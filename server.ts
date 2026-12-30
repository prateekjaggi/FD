import express, { type NextFunction, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildWhatsappUrl,
  formatPhoneDisplayFromDigits,
  formatQuoteMessage,
  type QuoteMode,
} from './shared/quoteMessage.ts';
import {
  claimAdminHash,
  createEnquiry,
  createJsonBackupSnapshot,
  generateReferenceId,
  getAnalyticsSummary,
  getClaimedAdminHash,
  listEnquiries,
  recordAnalyticsEvent,
  updateEmailDeliveryStatus,
  updateEnquiry,
  type LeadStatus,
} from './server/db.ts';
import {
  isEmailConfigured,
  sendCustomerAcknowledgement,
  sendOwnerLeadNotification,
} from './server/email.ts';

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const VALID_STATUSES: LeadStatus[] = ['New', 'Contacted', 'Follow-up', 'Closed'];
const ALLOWED_ANALYTICS_EVENTS = new Set([
  'whatsapp_click',
  'telephone_click',
  'guide_open',
  'enquiry_start',
  'enquiry_submit',
  'discovery_filter',
]);

const activeSessions = new Map<string, number>();
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const rateBuckets = new Map<string, number[]>();

function getPublicRuntimeConfig() {
  const whatsappDigits = (process.env.WHATSAPP_NUMBER || '').replace(/[^\d]/g, '');
  const whatsappDisplay =
    (process.env.WHATSAPP_DISPLAY || '').trim() ||
    formatPhoneDisplayFromDigits(whatsappDigits);
  const responseHoursRaw = (process.env.RESPONSE_HOURS_PROMISE || '').trim();
  const responsePromise = responseHoursRaw
    ? `We reply personally on WhatsApp, usually within ${responseHoursRaw} working hours.`
    : 'We reply personally on WhatsApp, usually within 2 to 4 working hours.';
  const howWeEarn =
    (process.env.HOW_WE_EARN_LINE || '').trim() ||
    'How Finer Detours earns: We are paid a standard commission by our partner hotels and suppliers, at no extra fee to you.';

  return {
    whatsappDigits,
    whatsappDisplay,
    baseCity: 'Mumbai',
    instagramHandle: '@finerdetours',
    instagramUrl: 'https://www.instagram.com/finerdetours/',
    responsePromise,
    howWeEarn,
    emailConfigured: isEmailConfigured(),
  };
}

function checkRateLimit(
  req: Request,
  res: Response,
  bucket: string,
  maxRequests: number,
  windowMs: number
): boolean {
  const ip =
    (typeof req.headers['x-forwarded-for'] === 'string'
      ? req.headers['x-forwarded-for'].split(',')[0].trim()
      : req.ip) || 'unknown';
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const timestamps = (rateBuckets.get(key) || []).filter(
    (ts) => now - ts < windowMs
  );

  if (timestamps.length >= maxRequests) {
    res.status(429).json({
      ok: false,
      error: 'Too many requests. Please wait a moment and try again.',
    });
    return false;
  }

  timestamps.push(now);
  rateBuckets.set(key, timestamps);
  return true;
}

function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyScryptHash(password: string, stored: string): boolean {
  const [salt, expectedHex] = stored.split(':');
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function timingSafeStringMatch(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function issueSessionToken(): { token: string; expiresAt: string } {
  const raw = crypto.randomBytes(32).toString('hex');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(raw)
    .digest('hex');
  const token = `${raw}.${sig}`;
  const expMs = Date.now() + SESSION_TTL_MS;
  activeSessions.set(token, expMs);
  return { token, expiresAt: new Date(expMs).toISOString() };
}

function verifyBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  const [raw, sig] = token.split('.');
  if (!raw || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(raw)
    .digest('hex');
  if (!timingSafeStringMatch(sig, expectedSig)) return null;

  const expMs = activeSessions.get(token);
  if (!expMs || Date.now() > expMs) {
    activeSessions.delete(token);
    return null;
  }
  return token;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = verifyBearerToken(req);
  if (!token) {
    res.status(401).json({
      ok: false,
      error: 'Authentication required to access team enquiries.',
    });
    return;
  }
  next();
}

function normalizeWhatsapp(value: string): string {
  return value.replace(/[\s\-()]/g, '');
}

function isValidWhatsapp(value: string): boolean {
  const normalized = normalizeWhatsapp(value);
  return /^\+?\d{10,15}$/.test(normalized);
}

function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function getBaseUrl(req: Request): string {
  const envUrl = process.env.APP_URL;
  if (envUrl && envUrl !== 'MY_APP_URL') {
    return envUrl.replace(/\/+$/, '');
  }
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const host = req.headers['x-forwarded-host'] || req.get('host') || 'localhost:3000';
  return `${proto}://${host}`;
}

function resolveServerPort(isProd: boolean): number {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--port' && args[i + 1]) {
      const parsed = Number(args[i + 1]);
      if (Number.isInteger(parsed) && parsed > 0) return parsed;
    } else if (arg.startsWith('--port=')) {
      const parsed = Number(arg.slice('--port='.length));
      if (Number.isInteger(parsed) && parsed > 0) return parsed;
    } else if (/^\d{2,5}$/.test(arg)) {
      const parsed = Number(arg);
      if (parsed > 0 && parsed < 65536) return parsed;
    }
  }

  const envPort = Number(process.env.PORT);
  const nginxPort = Number(process.env.NGINX_PORT);
  const defaultAppPort = Number(process.env.DEFAULT_APP_PORT) || 3000;

  if (!isProd && envPort && nginxPort && envPort === nginxPort) {
    return defaultAppPort;
  }

  return envPort || defaultAppPort;
}

async function startServer() {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production';
  const port = resolveServerPort(isProd);

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'finer-detours' });
  });

  // Public non-secret runtime configuration (never exposes owner email or secrets)
  app.get('/api/public-config', (_req, res) => {
    res.json({ ok: true, config: getPublicRuntimeConfig() });
  });

  // Robots & Sitemap
  app.get('/robots.txt', (req, res) => {
    const baseUrl = getBaseUrl(req);
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin\n\nSitemap: ${baseUrl}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = getBaseUrl(req);
    const today = new Date().toISOString().split('T')[0];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`;
    res.type('application/xml').send(xml);
  });

  // Never expose GET /api/trip-requests publicly
  app.get('/api/trip-requests', (_req, res) => {
    res.status(401).json({
      ok: false,
      error: 'Authentication required. Use the protected admin endpoint.',
    });
  });

  // Public quote enquiry submission:
  // 1) Honeypot spam check
  // 2) Validate fields strictly
  // 3) Generate reference ID (FD-YYYYMMDD-XXXX) & canonical text
  // 4) Persist lead in SQLite
  // 5) Attempt owner email notification & optional customer acknowledgement
  // 6) Return honest email delivery status + exact WhatsApp handoff text
  app.post('/api/trip-requests', async (req, res) => {
    if (!checkRateLimit(req, res, 'submit-enquiry', 15, 10 * 60 * 1000)) {
      return;
    }

    const body = req.body ?? {};

    // Honeypot field check (must stay empty for genuine submissions)
    const honeypot =
      typeof body.companyWebsite === 'string' ? body.companyWebsite.trim() : '';
    if (honeypot.length > 0) {
      res.status(400).json({
        ok: false,
        error: 'Unable to process this submission.',
      });
      return;
    }

    const mode: QuoteMode = body.mode === 'hotel' ? 'hotel' : 'trip';
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const whatsapp = typeof body.whatsapp === 'string' ? body.whatsapp.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const destination =
      typeof body.destination === 'string' ? body.destination.trim() : '';
    const departureCity =
      typeof body.departureCity === 'string' ? body.departureCity.trim() : '';
    const hotelOrLink =
      typeof body.hotelOrLink === 'string' ? body.hotelOrLink.trim() : '';
    const timing =
      typeof body.dates === 'string'
        ? body.dates.trim()
        : typeof body.timing === 'string'
          ? body.timing.trim()
          : '';
    const nights = Number(body.nights ?? 4);
    const adults = Number(body.adults);
    const children = Number(body.children ?? 0);
    const budgetBand =
      typeof body.budgetBand === 'string' ? body.budgetBand.trim() : '';
    const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
    const consentToContact = body.consentToContact === true;

    const fieldErrors: Record<string, string> = {};

    if (!name || name.length < 2 || name.length > 100) {
      fieldErrors.name = 'Please enter your name (2–100 characters).';
    }
    if (!whatsapp || !isValidWhatsapp(whatsapp)) {
      fieldErrors.whatsapp =
        'Please enter a valid 10 to 15 digit WhatsApp number.';
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fieldErrors.email = 'Please enter a valid email address or leave blank.';
    }
    if (!destination) {
      fieldErrors.destination = 'Please choose a destination.';
    }
    if (mode === 'hotel' && !hotelOrLink) {
      fieldErrors.hotelOrLink = 'Enter a hotel name or paste a reference link.';
    } else if (
      mode === 'hotel' &&
      hotelOrLink &&
      /^https?:\/\//i.test(hotelOrLink) &&
      !isSafeHttpUrl(hotelOrLink)
    ) {
      fieldErrors.hotelOrLink = 'Enter a valid http:// or https:// reference link.';
    }
    if (!timing) {
      fieldErrors.dates = 'Please share your travel dates or flexible month.';
    }
    if (!Number.isInteger(nights) || nights < 1 || nights > 60) {
      fieldErrors.nights = 'Please enter between 1 and 60 nights.';
    }
    if (!Number.isInteger(adults) || adults < 1 || adults > 30) {
      fieldErrors.adults = 'Please enter between 1 and 30 adults.';
    }
    if (!Number.isInteger(children) || children < 0 || children > 20) {
      fieldErrors.children = 'Please enter between 0 and 20 children.';
    }
    if (!consentToContact) {
      fieldErrors.consentToContact =
        'Please confirm Finer Detours may contact you about this enquiry.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      res.status(400).json({
        ok: false,
        error: 'Please check the highlighted fields.',
        fieldErrors,
      });
      return;
    }

    try {
      const referenceId = generateReferenceId();
      const canonicalMessage = formatQuoteMessage({
        referenceId,
        name,
        destination: destination.slice(0, 80),
        departureCity: departureCity.slice(0, 60),
        mode,
        hotelOrLink: mode === 'hotel' ? hotelOrLink.slice(0, 300) : 'Help me choose',
        dates: timing.slice(0, 80),
        nights,
        adults,
        children,
        budget: budgetBand.slice(0, 80),
        notes: notes.slice(0, 1500),
      });

      const record = createEnquiry({
        referenceId,
        mode,
        name,
        whatsapp: normalizeWhatsapp(whatsapp),
        ...(email ? { email: email.slice(0, 140) } : {}),
        destination: destination.slice(0, 80),
        ...(departureCity ? { departureCity: departureCity.slice(0, 60) } : {}),
        ...(mode === 'hotel' && hotelOrLink
          ? { hotelOrLink: hotelOrLink.slice(0, 300) }
          : { hotelOrLink: 'Help me choose' }),
        timing: timing.slice(0, 80),
        nights,
        adults,
        children,
        budgetBand: budgetBand.slice(0, 80) || 'Please advise',
        ...(notes ? { notes: notes.slice(0, 1500) } : {}),
        consentToContact,
        canonicalMessage,
      });

      const runtimeCfg = getPublicRuntimeConfig();

      // Send owner email & optional customer acknowledgement (never fails lead save)
      const ownerResult = await sendOwnerLeadNotification({
        referenceId,
        canonicalMessage,
        whatsapp: record.whatsapp,
        customerEmail: record.email,
        destination: record.destination,
        name: record.name,
        consentToContact,
      });

      let customerResult = {
        sent: false,
        configured: ownerResult.configured,
        error: undefined as string | undefined,
      };
      if (record.email) {
        const ack = await sendCustomerAcknowledgement({
          to: record.email,
          referenceId,
          name: record.name,
          responsePromise: runtimeCfg.responsePromise,
          canonicalMessage,
        });
        customerResult = {
          sent: ack.sent,
          configured: ack.configured,
          error: ack.error,
        };
      }

      const emailErrorSummary = [ownerResult.error, customerResult.error]
        .filter(Boolean)
        .join(' | ');

      updateEmailDeliveryStatus(record.id, {
        ownerEmailSent: ownerResult.sent,
        customerAckSent: customerResult.sent,
        emailError: emailErrorSummary,
      });

      recordAnalyticsEvent('enquiry_submit', record.destination);

      const whatsappUrl = buildWhatsappUrl(
        runtimeCfg.whatsappDigits,
        canonicalMessage
      );

      let emailNote = '';
      if (!ownerResult.configured) {
        emailNote =
          'Email notifications are not configured on the server yet. Your request is saved — please also send it on WhatsApp below.';
      } else if (!ownerResult.sent) {
        emailNote =
          'Your request is saved, but email notification could not be sent. Please also send it on WhatsApp below.';
      } else if (record.email && !customerResult.sent) {
        emailNote =
          'Your request is saved and emailed to our team, though your confirmation email could not be delivered. You can also send on WhatsApp below.';
      }

      res.status(201).json({
        ok: true,
        referenceId,
        canonicalMessage,
        whatsappUrl,
        emailStatus: {
          configured: ownerResult.configured,
          ownerEmailSent: ownerResult.sent,
          customerAckSent: customerResult.sent,
          note: emailNote,
        },
        request: {
          ...record,
          ownerEmailSent: ownerResult.sent,
          customerAckSent: customerResult.sent,
          ...(emailErrorSummary ? { emailError: emailErrorSummary } : {}),
        },
      });
    } catch {
      res.status(500).json({
        ok: false,
        error:
          'Could not save your enquiry right now. Please connect on WhatsApp directly.',
      });
    }
  });

  // Privacy-safe analytics tracking (no PII)
  app.post('/api/analytics', (req, res) => {
    if (!checkRateLimit(req, res, 'analytics', 60, 60 * 1000)) return;
    const eventName =
      typeof req.body?.eventName === 'string' ? req.body.eventName.trim() : '';
    const label =
      typeof req.body?.label === 'string'
        ? req.body.label.trim().slice(0, 80)
        : '';

    if (!ALLOWED_ANALYTICS_EVENTS.has(eventName)) {
      res.status(400).json({ ok: false, error: 'Unsupported event.' });
      return;
    }

    try {
      recordAnalyticsEvent(eventName, label);
      res.status(204).end();
    } catch {
      res.status(500).json({ ok: false });
    }
  });

  // Admin auth status
  app.get('/api/admin/auth-status', (_req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const claimedHash = getClaimedAdminHash();
    res.json({
      ok: true,
      configuredViaEnv: envPasscode.length > 0,
      claimed: Boolean(claimedHash) || envPasscode.length > 0,
    });
  });

  // First-run admin passcode claim (only when ADMIN_PASSCODE is unset and DB is unclaimed)
  app.post('/api/admin/claim', (req, res) => {
    if (!checkRateLimit(req, res, 'admin-auth', 10, 15 * 60 * 1000)) return;

    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0 || getClaimedAdminHash()) {
      res.status(409).json({
        ok: false,
        error: 'Team passcode is already configured. Please sign in.',
      });
      return;
    }

    const passcode =
      typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 8 || passcode.length > 128) {
      res.status(400).json({
        ok: false,
        error: 'Choose a passcode of at least 8 characters.',
      });
      return;
    }

    const hashed = hashPasswordScrypt(passcode);
    const created = claimAdminHash(hashed);
    if (!created) {
      res.status(409).json({
        ok: false,
        error: 'Team passcode was already claimed. Please sign in.',
      });
      return;
    }

    const session = issueSessionToken();
    res.status(201).json({ ok: true, ...session });
  });

  // Admin sign-in
  app.post('/api/admin/login', (req, res) => {
    if (!checkRateLimit(req, res, 'admin-auth', 12, 15 * 60 * 1000)) return;

    const passcode =
      typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ ok: false, error: 'Enter your team passcode.' });
      return;
    }

    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    let valid = false;

    if (envPasscode.length > 0) {
      valid = timingSafeStringMatch(passcode, envPasscode);
    } else {
      const storedHash = getClaimedAdminHash();
      if (!storedHash) {
        res.status(409).json({
          ok: false,
          error: 'No team passcode configured yet. Set one up first.',
        });
        return;
      }
      valid = verifyScryptHash(passcode, storedHash);
    }

    if (!valid) {
      res.status(401).json({ ok: false, error: 'Incorrect passcode.' });
      return;
    }

    const session = issueSessionToken();
    res.json({ ok: true, ...session });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = verifyBearerToken(req);
    if (token) activeSessions.delete(token);
    res.json({ ok: true });
  });

  // Protected lead management routes
  app.get('/api/admin/enquiries', requireAdmin, (req, res) => {
    try {
      const enquiries = listEnquiries({
        search: typeof req.query.search === 'string' ? req.query.search : undefined,
        destination:
          typeof req.query.destination === 'string'
            ? req.query.destination
            : undefined,
        status: typeof req.query.status === 'string' ? req.query.status : undefined,
        from: typeof req.query.from === 'string' ? req.query.from : undefined,
        to: typeof req.query.to === 'string' ? req.query.to : undefined,
      });
      res.json({ ok: true, count: enquiries.length, enquiries });
    } catch {
      res.status(500).json({ ok: false, error: 'Unable to load enquiries.' });
    }
  });

  app.patch('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
    const rawId = req.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;
    const status = req.body?.status;
    const internalNotes = req.body?.internalNotes;

    if (status !== undefined && !VALID_STATUSES.includes(status)) {
      res.status(400).json({ ok: false, error: 'Invalid enquiry status.' });
      return;
    }
    if (
      internalNotes !== undefined &&
      (typeof internalNotes !== 'string' || internalNotes.length > 2000)
    ) {
      res.status(400).json({
        ok: false,
        error: 'Internal notes must be text up to 2000 characters.',
      });
      return;
    }

    const updated = updateEnquiry(id, {
      ...(status !== undefined ? { status } : {}),
      ...(internalNotes !== undefined ? { internalNotes } : {}),
    });

    if (!updated) {
      res.status(404).json({ ok: false, error: 'Enquiry not found.' });
      return;
    }

    res.json({ ok: true, enquiry: updated });
  });

  app.get('/api/admin/analytics', requireAdmin, (_req, res) => {
    try {
      res.json({ ok: true, summary: getAnalyticsSummary() });
    } catch {
      res.status(500).json({ ok: false, error: 'Unable to load analytics.' });
    }
  });

  app.get('/api/admin/backup', requireAdmin, async (_req, res) => {
    try {
      const snapshot = await createJsonBackupSnapshot();
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${snapshot.filename}"`
      );
      res.json({
        ok: true,
        exportedAt: snapshot.exportedAt,
        count: snapshot.enquiries.length,
        enquiries: snapshot.enquiries,
      });
    } catch {
      res.status(500).json({ ok: false, error: 'Backup generation failed.' });
    }
  });

  let resolveViteReady!: (vite: import('vite').ViteDevServer) => void;
  let rejectViteReady!: (err: unknown) => void;
  const viteReady = new Promise<import('vite').ViteDevServer>((resolve, reject) => {
    resolveViteReady = resolve;
    rejectViteReady = reject;
  });

  if (isProd) {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (
        req.method !== 'GET' ||
        req.path.startsWith('/api/') ||
        req.path.startsWith('/assets/') ||
        req.path.startsWith('/images/')
      ) {
        return next();
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    app.use(async (req, res, next) => {
      try {
        const vite = await viteReady;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  }

  const httpServer = app.listen(port, '0.0.0.0', () => {
    console.log(`Finer Detours server listening on http://0.0.0.0:${port}`);
    if (!isProd) {
      import('vite')
        .then(({ createServer: createViteServer }) =>
          createViteServer({
            server: {
              middlewareMode: true,
              hmr: false,
              watch: process.env.DISABLE_HMR === 'true' ? null : {},
            },
            appType: 'spa',
          })
        )
        .then(resolveViteReady)
        .catch((err) => {
          console.error('Vite middleware initialization failed:', err);
          rejectViteReady(err);
          process.exit(1);
        });
    }
  });

  httpServer.on('error', (err) => {
    console.error('HTTP server error:', err);
    process.exit(1);
  });

  let shuttingDown = false;
  const shutdown = async () => {
    if (shuttingDown) return;
    shuttingDown = true;
    const forceTimer = setTimeout(() => process.exit(0), 1500);
    forceTimer.unref();
    try {
      if (!isProd) {
        const vite = await viteReady.catch(() => null);
        if (vite) await vite.close().catch(() => {});
      }
      await new Promise<void>((resolve) => {
        httpServer.close(() => resolve());
        httpServer.closeAllConnections?.();
      });
    } finally {
      process.exit(0);
    }
  };

  process.once('SIGTERM', () => {
    void shutdown();
  });
  process.once('SIGINT', () => {
    void shutdown();
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
