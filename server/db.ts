import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export type LeadStatus = 'New' | 'Contacted' | 'Follow-up' | 'Closed';

export interface TripEnquiryRecord {
  id: string;
  referenceId: string;
  createdAt: string;
  updatedAt: string;
  mode: 'hotel' | 'trip';
  name: string;
  whatsapp: string;
  email?: string;
  destination: string;
  departureCity?: string;
  hotelOrLink?: string;
  timing: string;
  nights: number;
  adults: number;
  children: number;
  budgetBand: string;
  notes?: string;
  consentToContact: boolean;
  canonicalMessage: string;
  ownerEmailSent: boolean;
  customerAckSent: boolean;
  emailError?: string;
  status: LeadStatus;
  internalNotes: string;
}

export interface AnalyticsSummary {
  eventName: string;
  count: number;
  lastTriggeredAt: string;
}

const SERVER_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(SERVER_DIR, '..');
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const BACKUPS_DIR = path.join(DATA_DIR, 'backups');
const DB_PATH = path.join(DATA_DIR, 'finer-detours.db');

fsSync.mkdirSync(DATA_DIR, { recursive: true });
fsSync.mkdirSync(BACKUPS_DIR, { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA busy_timeout = 5000;');

db.exec(`
  CREATE TABLE IF NOT EXISTS trip_requests (
    id TEXT PRIMARY KEY,
    reference_id TEXT DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    mode TEXT NOT NULL DEFAULT 'trip',
    name TEXT NOT NULL,
    whatsapp TEXT NOT NULL,
    destination TEXT NOT NULL,
    departure_city TEXT NOT NULL DEFAULT 'Mumbai',
    hotel_or_link TEXT DEFAULT '',
    timing TEXT NOT NULL,
    duration TEXT NOT NULL DEFAULT '4 nights',
    nights INTEGER NOT NULL DEFAULT 4,
    budget_band TEXT NOT NULL DEFAULT 'Please advise',
    adults INTEGER NOT NULL,
    children INTEGER NOT NULL DEFAULT 0,
    trip_type TEXT NOT NULL DEFAULT 'Couple',
    special_requirements TEXT DEFAULT '',
    email TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    consent_to_contact INTEGER NOT NULL DEFAULT 0,
    canonical_message TEXT DEFAULT '',
    owner_email_sent INTEGER NOT NULL DEFAULT 0,
    customer_ack_sent INTEGER NOT NULL DEFAULT 0,
    email_error TEXT DEFAULT '',
    deal_alerts_opt_in INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'New',
    internal_notes TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS admin_credentials (
    id TEXT PRIMARY KEY,
    password_hash TEXT NOT NULL,
    claimed_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS analytics_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_name TEXT NOT NULL,
    label TEXT DEFAULT '',
    created_at TEXT NOT NULL
  );
`);

// Safe idempotent column migrations for existing databases
const existingCols = new Set(
  (db.prepare('PRAGMA table_info(trip_requests)').all() as Array<{ name: string }>).map(
    (c) => c.name
  )
);

const MIGRATIONS: Array<[string, string]> = [
  ['reference_id', "TEXT DEFAULT ''"],
  ['mode', "TEXT NOT NULL DEFAULT 'trip'"],
  ['hotel_or_link', "TEXT DEFAULT ''"],
  ['nights', 'INTEGER NOT NULL DEFAULT 4'],
  ['consent_to_contact', 'INTEGER NOT NULL DEFAULT 0'],
  ['canonical_message', "TEXT DEFAULT ''"],
  ['owner_email_sent', 'INTEGER NOT NULL DEFAULT 0'],
  ['customer_ack_sent', 'INTEGER NOT NULL DEFAULT 0'],
  ['email_error', "TEXT DEFAULT ''"],
];

for (const [col, def] of MIGRATIONS) {
  if (!existingCols.has(col)) {
    db.exec(`ALTER TABLE trip_requests ADD COLUMN ${col} ${def};`);
  }
}

db.exec(
  "CREATE UNIQUE INDEX IF NOT EXISTS idx_trip_requests_reference_id ON trip_requests(reference_id) WHERE reference_id != '';"
);

const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function istDateStamp(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const y = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const m = parts.find((p) => p.type === 'month')?.value ?? '01';
  const d = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${y}${m}${d}`;
}

export function generateReferenceId(now = new Date()): string {
  const datePart = istDateStamp(now);
  const checkStmt = db.prepare(
    'SELECT 1 FROM trip_requests WHERE reference_id = ? LIMIT 1'
  );
  for (let attempt = 0; attempt < 10; attempt++) {
    const bytes = crypto.randomBytes(4);
    let suffix = '';
    for (let i = 0; i < 4; i++) {
      suffix += REF_ALPHABET[bytes[i] % REF_ALPHABET.length];
    }
    const candidate = `FD-${datePart}-${suffix}`;
    if (!checkStmt.get(candidate)) return candidate;
  }
  return `FD-${datePart}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
}

function mapRow(row: Record<string, unknown>): TripEnquiryRecord {
  return {
    id: String(row.id),
    referenceId: String(row.reference_id || ''),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    mode: row.mode === 'hotel' ? 'hotel' : 'trip',
    name: String(row.name),
    whatsapp: String(row.whatsapp),
    ...(row.email ? { email: String(row.email) } : {}),
    destination: String(row.destination),
    ...(row.departure_city ? { departureCity: String(row.departure_city) } : {}),
    ...(row.hotel_or_link ? { hotelOrLink: String(row.hotel_or_link) } : {}),
    timing: String(row.timing),
    nights: Number(row.nights || 4),
    adults: Number(row.adults),
    children: Number(row.children || 0),
    budgetBand: String(row.budget_band || 'Please advise'),
    ...(row.notes ? { notes: String(row.notes) } : {}),
    consentToContact: Boolean(row.consent_to_contact),
    canonicalMessage: String(row.canonical_message || ''),
    ownerEmailSent: Boolean(row.owner_email_sent),
    customerAckSent: Boolean(row.customer_ack_sent),
    ...(row.email_error ? { emailError: String(row.email_error) } : {}),
    status: (row.status as LeadStatus) || 'New',
    internalNotes: String(row.internal_notes || ''),
  };
}

export function createEnquiry(input: {
  referenceId: string;
  mode: 'hotel' | 'trip';
  name: string;
  whatsapp: string;
  email?: string;
  destination: string;
  departureCity?: string;
  hotelOrLink?: string;
  timing: string;
  nights: number;
  adults: number;
  children: number;
  budgetBand: string;
  notes?: string;
  consentToContact: boolean;
  canonicalMessage: string;
}): TripEnquiryRecord {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const durationLabel = `${input.nights} nights`;
  const stmt = db.prepare(`
    INSERT INTO trip_requests (
      id, reference_id, created_at, updated_at, mode, name, whatsapp, destination,
      departure_city, hotel_or_link, timing, duration, nights, budget_band, adults, children,
      trip_type, special_requirements, email, notes, consent_to_contact, canonical_message,
      owner_email_sent, customer_ack_sent, email_error, deal_alerts_opt_in,
      status, internal_notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Enquiry', '', ?, ?, ?, ?, 0, 0, '', 0, 'New', '')
  `);

  stmt.run(
    id,
    input.referenceId,
    now,
    now,
    input.mode,
    input.name,
    input.whatsapp,
    input.destination,
    input.departureCity || '',
    input.hotelOrLink || '',
    input.timing,
    durationLabel,
    input.nights,
    input.budgetBand,
    input.adults,
    input.children,
    input.email || '',
    input.notes || '',
    input.consentToContact ? 1 : 0,
    input.canonicalMessage
  );

  return {
    id,
    referenceId: input.referenceId,
    createdAt: now,
    updatedAt: now,
    mode: input.mode,
    name: input.name,
    whatsapp: input.whatsapp,
    ...(input.email ? { email: input.email } : {}),
    destination: input.destination,
    ...(input.departureCity ? { departureCity: input.departureCity } : {}),
    ...(input.hotelOrLink ? { hotelOrLink: input.hotelOrLink } : {}),
    timing: input.timing,
    nights: input.nights,
    adults: input.adults,
    children: input.children,
    budgetBand: input.budgetBand,
    ...(input.notes ? { notes: input.notes } : {}),
    consentToContact: input.consentToContact,
    canonicalMessage: input.canonicalMessage,
    ownerEmailSent: false,
    customerAckSent: false,
    status: 'New',
    internalNotes: '',
  };
}

export function updateEmailDeliveryStatus(
  id: string,
  status: {
    ownerEmailSent: boolean;
    customerAckSent: boolean;
    emailError?: string;
  }
): void {
  db.prepare(
    'UPDATE trip_requests SET owner_email_sent = ?, customer_ack_sent = ?, email_error = ?, updated_at = ? WHERE id = ?'
  ).run(
    status.ownerEmailSent ? 1 : 0,
    status.customerAckSent ? 1 : 0,
    (status.emailError || '').slice(0, 400),
    new Date().toISOString(),
    id
  );
}

export interface EnquiryQueryFilter {
  search?: string;
  destination?: string;
  status?: string;
  from?: string;
  to?: string;
}

export function listEnquiries(filter: EnquiryQueryFilter = {}): TripEnquiryRecord[] {
  const conditions: string[] = [];
  const params: Array<string> = [];

  if (filter.destination && filter.destination !== 'All') {
    conditions.push('destination = ?');
    params.push(filter.destination);
  }
  if (filter.status && filter.status !== 'All') {
    conditions.push('status = ?');
    params.push(filter.status);
  }
  if (filter.from) {
    conditions.push('created_at >= ?');
    params.push(filter.from);
  }
  if (filter.to) {
    conditions.push('created_at <= ?');
    params.push(`${filter.to}T23:59:59.999Z`);
  }
  if (filter.search) {
    const q = `%${filter.search.trim().toLowerCase()}%`;
    conditions.push(
      '(LOWER(reference_id) LIKE ? OR LOWER(name) LIKE ? OR LOWER(whatsapp) LIKE ? OR LOWER(destination) LIKE ? OR LOWER(hotel_or_link) LIKE ? OR LOWER(notes) LIKE ?)'
    );
    params.push(q, q, q, q, q, q);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `SELECT * FROM trip_requests ${where} ORDER BY created_at DESC LIMIT 500`;
  const rows = db.prepare(sql).all(...params) as Array<Record<string, unknown>>;
  return rows.map(mapRow);
}

export function updateEnquiry(
  id: string,
  updates: { status?: LeadStatus; internalNotes?: string }
): TripEnquiryRecord | null {
  const existing = db
    .prepare('SELECT * FROM trip_requests WHERE id = ?')
    .get(id) as Record<string, unknown> | undefined;
  if (!existing) return null;

  const now = new Date().toISOString();
  const nextStatus = updates.status ?? (existing.status as LeadStatus);
  const nextNotes =
    updates.internalNotes !== undefined
      ? updates.internalNotes
      : String(existing.internal_notes || '');

  db.prepare(
    'UPDATE trip_requests SET status = ?, internal_notes = ?, updated_at = ? WHERE id = ?'
  ).run(nextStatus, nextNotes, now, id);

  const updated = db
    .prepare('SELECT * FROM trip_requests WHERE id = ?')
    .get(id) as Record<string, unknown>;
  return mapRow(updated);
}

export function getClaimedAdminHash(): string | null {
  const row = db
    .prepare("SELECT password_hash FROM admin_credentials WHERE id = 'primary'")
    .get() as { password_hash: string } | undefined;
  return row ? row.password_hash : null;
}

export function claimAdminHash(passwordHash: string): boolean {
  const result = db
    .prepare(
      "INSERT OR IGNORE INTO admin_credentials (id, password_hash, claimed_at) VALUES ('primary', ?, ?)"
    )
    .run(passwordHash, new Date().toISOString());
  return Number(result.changes) > 0;
}

export function recordAnalyticsEvent(eventName: string, label: string): void {
  db.prepare(
    'INSERT INTO analytics_events (event_name, label, created_at) VALUES (?, ?, ?)'
  ).run(eventName, label, new Date().toISOString());
}

export function getAnalyticsSummary(): AnalyticsSummary[] {
  const rows = db
    .prepare(
      `SELECT event_name, COUNT(*) as cnt, MAX(created_at) as last_at
       FROM analytics_events
       GROUP BY event_name
       ORDER BY cnt DESC`
    )
    .all() as Array<{ event_name: string; cnt: number; last_at: string }>;

  return rows.map((r) => ({
    eventName: r.event_name,
    count: Number(r.cnt),
    lastTriggeredAt: String(r.last_at),
  }));
}

export async function createJsonBackupSnapshot(): Promise<{
  filename: string;
  exportedAt: string;
  enquiries: TripEnquiryRecord[];
}> {
  const enquiries = listEnquiries();
  const exportedAt = new Date().toISOString();
  const stamp = exportedAt.replace(/[:.]/g, '-');
  const filename = `finer-detours-backup-${stamp}.json`;
  const targetPath = path.resolve(BACKUPS_DIR, filename);

  if (!targetPath.startsWith(BACKUPS_DIR + path.sep)) {
    throw new Error('Invalid backup path.');
  }

  const payload = {
    exportedAt,
    count: enquiries.length,
    enquiries,
  };

  await fs.writeFile(targetPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');

  const files = (await fs.readdir(BACKUPS_DIR))
    .filter((f) => f.startsWith('finer-detours-backup-') && f.endsWith('.json'))
    .sort()
    .reverse();

  for (const stale of files.slice(10)) {
    const stalePath = path.resolve(BACKUPS_DIR, stale);
    if (stalePath.startsWith(BACKUPS_DIR + path.sep)) {
      await fs.unlink(stalePath).catch(() => {});
    }
  }

  return { filename, exportedAt, enquiries };
}
