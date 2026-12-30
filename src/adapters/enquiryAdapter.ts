import type {
  EmailDeliveryStatus,
  EnquirySubmissionPayload,
  TripEnquiryRecord,
} from '../types';

export interface EnquirySubmissionResult {
  ok: boolean;
  referenceId?: string;
  canonicalMessage?: string;
  whatsappUrl?: string;
  emailStatus?: EmailDeliveryStatus;
  record?: TripEnquiryRecord;
  error?: string;
  fieldErrors?: Record<string, string>;
}

export async function submitEnquiry(
  payload: EnquirySubmissionPayload
): Promise<EnquirySubmissionResult> {
  try {
    const response = await fetch('/api/trip-requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: payload.mode,
        name: payload.name.trim(),
        whatsapp: payload.whatsapp.replace(/[\s\-()]/g, ''),
        email: payload.email.trim(),
        destination: payload.destination,
        departureCity: payload.departureCity.trim(),
        hotelOrLink: payload.hotelOrLink.trim(),
        dates: payload.dates.trim(),
        nights: payload.nights,
        adults: payload.adults,
        children: payload.children,
        budgetBand: payload.budgetBand,
        notes: payload.notes.trim(),
        consentToContact: payload.consentToContact,
        companyWebsite: payload.companyWebsite,
      }),
    });

    const data = await response.json();
    if (!response.ok || !data?.ok) {
      return {
        ok: false,
        fieldErrors: data?.fieldErrors,
        error:
          data?.error ||
          'Could not save your request right now. Please check the form or use WhatsApp directly.',
      };
    }

    return {
      ok: true,
      referenceId: data.referenceId,
      canonicalMessage: data.canonicalMessage,
      whatsappUrl: data.whatsappUrl || '',
      emailStatus: data.emailStatus,
      record: data.request as TripEnquiryRecord,
    };
  } catch {
    return {
      ok: false,
      error:
        'Network issue while saving your request. Your text is preserved below — please try again or copy it for WhatsApp.',
    };
  }
}
