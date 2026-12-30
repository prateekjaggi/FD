export const DESTINATION_GROUPS = [
  'International favourites',
  'India, done properly',
] as const;

export type DestinationGroupLabel = (typeof DESTINATION_GROUPS)[number];

export const DESTINATION_ORDER = [
  'Singapore',
  'Japan',
  'Goa',
  'Himachal',
  'Thailand',
  'Bali',
  'UAE',
  'Maldives',
  'Rajasthan',
  'Kerala',
] as const;

export type OrderedDestinationName = (typeof DESTINATION_ORDER)[number];

export const ANOTHER_DESTINATION_LABEL = 'Another destination';

export const FORM_DESTINATION_OPTIONS: readonly string[] = [
  ...DESTINATION_ORDER,
  ANOTHER_DESTINATION_LABEL,
];

export const DEFAULT_DESTINATION: OrderedDestinationName = 'Singapore';

export const DEPARTURE_CITY_OPTIONS: readonly string[] = [
  '',
  'Mumbai',
  'Delhi NCR',
  'Bengaluru',
  'Hyderabad',
  'Chennai',
  'Pune',
  'Ahmedabad',
  'Kolkata',
  'Other city',
];

export type QuoteMode = 'hotel' | 'trip';

export interface QuoteMessageFields {
  referenceId?: string;
  name?: string;
  destination?: string;
  departureCity?: string;
  mode: QuoteMode;
  hotelOrLink?: string;
  dates?: string;
  nights?: number | string;
  adults: number;
  children: number;
  budget?: string;
  notes?: string;
}

/**
 * Single source of truth for the verbatim WhatsApp message, live preview callout,
 * copy button, owner notification email body, and success screen confirmation.
 * Empty lines are omitted strictly.
 */
export function formatQuoteMessage(fields: QuoteMessageFields): string {
  const lines: string[] = ['Hello Finer Detours, I would like a quote.'];

  const ref = (fields.referenceId ?? '').trim();
  if (ref) {
    lines.push(`Ref: ${ref}`);
  }

  const name = (fields.name ?? '').trim();
  if (name) {
    lines.push(`Name: ${name}`);
  }

  const destination = (fields.destination ?? '').trim();
  if (destination) {
    lines.push(`Destination: ${destination}`);
  }

  const departureCity = (fields.departureCity ?? '').trim();
  if (departureCity) {
    lines.push(`Departure: ${departureCity}`);
  }

  const hotelValue =
    fields.mode === 'trip'
      ? 'Help me choose'
      : (fields.hotelOrLink ?? '').trim();
  if (hotelValue) {
    lines.push(`Hotel/link: ${hotelValue}`);
  }

  const dates = (fields.dates ?? '').trim();
  const nightsRaw =
    fields.nights !== undefined && fields.nights !== null
      ? String(fields.nights).trim()
      : '';
  const nightsNum = nightsRaw ? Number(nightsRaw) : NaN;
  const hasValidNights = Number.isInteger(nightsNum) && nightsNum > 0;

  if (dates && hasValidNights) {
    lines.push(`Dates: ${dates} · ${nightsNum} nights`);
  } else if (dates) {
    lines.push(`Dates: ${dates}`);
  } else if (hasValidNights) {
    lines.push(`Dates: ${nightsNum} nights`);
  }

  const adults = Number.isFinite(fields.adults) ? Math.max(1, Math.trunc(fields.adults)) : 2;
  const children = Number.isFinite(fields.children) ? Math.max(0, Math.trunc(fields.children)) : 0;
  lines.push(`Travellers: ${adults} adults, ${children} children`);

  const budget = (fields.budget ?? '').trim();
  lines.push(`Budget: ${budget || 'Please advise'}`);

  const notes = (fields.notes ?? '').trim();
  lines.push(`Notes: ${notes || '-'}`);

  lines.push(
    'Please compare like-for-like (same room, breakfast, taxes, cancellation) and share my quote here.'
  );

  return lines.join('\n');
}

export function buildWhatsappUrl(digitsOnly: string, message: string): string {
  const cleanDigits = digitsOnly.replace(/[^\d]/g, '');
  if (!cleanDigits) return '';
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}

export function formatPhoneDisplayFromDigits(digitsOnly: string): string {
  const clean = digitsOnly.replace(/[^\d]/g, '');
  if (clean.length === 12 && clean.startsWith('91')) {
    return `+91 ${clean.slice(2, 7)} ${clean.slice(7)}`;
  }
  return clean ? `+${clean}` : '';
}
