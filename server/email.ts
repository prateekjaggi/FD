export interface EmailSendResult {
  sent: boolean;
  configured: boolean;
  error?: string;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getEmailConfig(): {
  apiKey: string;
  ownerEmail: string;
  from: string;
} | null {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const ownerEmail = (process.env.OWNER_EMAIL || '').trim();
  const from = (process.env.EMAIL_FROM || '').trim();
  if (!apiKey || !ownerEmail || !from) return null;
  return { apiKey, ownerEmail, from };
}

export function isEmailConfigured(): boolean {
  return getEmailConfig() !== null;
}

async function sendViaResend(params: {
  apiKey: string;
  from: string;
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: params.from,
        to: [params.to],
        ...(params.replyTo ? { reply_to: params.replyTo } : {}),
        subject: params.subject,
        text: params.text,
        html: params.html,
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      return {
        ok: false,
        error: `Email provider returned ${response.status}${errText ? `: ${errText.slice(0, 160)}` : ''}`,
      };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error sending email.',
    };
  }
}

export async function sendOwnerLeadNotification(params: {
  referenceId: string;
  canonicalMessage: string;
  whatsapp: string;
  customerEmail?: string;
  destination: string;
  name: string;
  consentToContact: boolean;
}): Promise<EmailSendResult> {
  const cfg = getEmailConfig();
  if (!cfg) {
    return {
      sent: false,
      configured: false,
      error: 'Owner email delivery is not configured.',
    };
  }

  const text = [
    params.canonicalMessage,
    '',
    '---',
    `Customer WhatsApp: ${params.whatsapp}`,
    ...(params.customerEmail ? [`Customer Email: ${params.customerEmail}`] : []),
    `Consent to contact: ${params.consentToContact ? 'Yes' : 'No'}`,
  ].join('\n');

  const html = `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #1A1A1A; max-width: 600px;">
  <h2 style="margin: 0 0 12px; color: #123F36;">New Quote Request · ${escapeHtml(params.referenceId)}</h2>
  <pre style="white-space: pre-wrap; font-family: inherit; background: #FBF8F3; border: 1px solid #D9CBB7; padding: 14px; line-height: 1.55;">${escapeHtml(params.canonicalMessage)}</pre>
  <p style="font-size: 14px; color: #4A4540; margin-top: 16px;">
    <strong>WhatsApp:</strong> ${escapeHtml(params.whatsapp)}<br/>
    ${params.customerEmail ? `<strong>Email:</strong> ${escapeHtml(params.customerEmail)}<br/>` : ''}
    <strong>Consent to contact:</strong> ${params.consentToContact ? 'Yes' : 'No'}
  </p>
</div>`;

  const result = await sendViaResend({
    apiKey: cfg.apiKey,
    from: cfg.from,
    to: cfg.ownerEmail,
    replyTo: params.customerEmail || undefined,
    subject: `New quote request · ${params.referenceId} · ${params.destination} (${params.name})`,
    text,
    html,
  });

  return {
    sent: result.ok,
    configured: true,
    ...(result.error ? { error: result.error } : {}),
  };
}

export async function sendCustomerAcknowledgement(params: {
  to: string;
  referenceId: string;
  name: string;
  responsePromise: string;
  canonicalMessage: string;
}): Promise<EmailSendResult> {
  const cfg = getEmailConfig();
  if (!cfg) {
    return {
      sent: false,
      configured: false,
      error: 'Customer email delivery is not configured.',
    };
  }

  const text = [
    `Hello ${params.name},`,
    '',
    `Thank you for reaching out to Finer Detours. Your quote request has been received with reference ${params.referenceId}.`,
    params.responsePromise,
    '',
    'Copy of the exact request shared with our team:',
    '',
    params.canonicalMessage,
    '',
    'Process: Quote → Approve → Pay → Voucher → Cancellation terms in writing.',
    'Finer Detours · Mumbai, India',
  ].join('\n');

  const html = `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #1A1A1A; max-width: 600px;">
  <h2 style="margin: 0 0 12px; color: #123F36;">Request received · Ref ${escapeHtml(params.referenceId)}</h2>
  <p style="line-height: 1.55;">Hello ${escapeHtml(params.name)},</p>
  <p style="line-height: 1.55;">Thank you for reaching out to Finer Detours. Your quote request has been received with reference <strong>${escapeHtml(params.referenceId)}</strong>.</p>
  <p style="line-height: 1.55;">${escapeHtml(params.responsePromise)}</p>
  <pre style="white-space: pre-wrap; font-family: inherit; background: #FBF8F3; border: 1px solid #D9CBB7; padding: 14px; line-height: 1.55; margin-top: 16px;">${escapeHtml(params.canonicalMessage)}</pre>
  <p style="font-size: 13px; color: #4A4540; margin-top: 18px;">Quote → Approve → Pay → Voucher → Cancellation terms in writing.<br/>Finer Detours · Mumbai, India</p>
</div>`;

  const result = await sendViaResend({
    apiKey: cfg.apiKey,
    from: cfg.from,
    to: params.to,
    replyTo: cfg.ownerEmail,
    subject: `Finer Detours quote request received · Ref ${params.referenceId}`,
    text,
    html,
  });

  return {
    sent: result.ok,
    configured: true,
    ...(result.error ? { error: result.error } : {}),
  };
}
