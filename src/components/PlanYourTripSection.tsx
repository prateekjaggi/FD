import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  Phone,
} from 'lucide-react';
import {
  ANOTHER_DESTINATION_LABEL,
  DEFAULT_DESTINATION,
  DEPARTURE_CITY_OPTIONS,
  FORM_DESTINATION_OPTIONS,
  formatQuoteMessage,
  type QuoteMode,
} from '../../shared/quoteMessage';
import {
  submitEnquiry,
  type EnquirySubmissionResult,
} from '../adapters/enquiryAdapter';
import {
  BUDGET_BAND_OPTIONS,
  PROCESS_CHAIN_LINE,
} from '../config/content';
import { useRuntimeConfig } from '../config/runtimeConfig';
import { trackEvent } from '../utils/analytics';
import { buildTelHref } from '../utils/formatters';
import { Button, Input, SelectField, Stepper } from './ui/Primitives';

export interface PlanFormPrefill {
  mode?: QuoteMode;
  destination?: string;
  hotelOrLink?: string;
  notes?: string;
  nonce?: number;
}

interface PlanYourTripSectionProps {
  activeMode: QuoteMode;
  onChangeMode: (mode: QuoteMode) => void;
  prefill?: PlanFormPrefill | null;
  onOpenPrivacy: () => void;
}

const DESTINATION_SELECT_ITEMS = FORM_DESTINATION_OPTIONS.map((name) => ({
  value: name,
  label: name,
}));

const DEPARTURE_CITY_ITEMS = DEPARTURE_CITY_OPTIONS.map((city) => ({
  value: city,
  label: city || 'Select departure city',
}));

export const PlanYourTripSection: React.FC<PlanYourTripSectionProps> = ({
  activeMode,
  onChangeMode,
  prefill,
  onOpenPrivacy,
}) => {
  const runtimeCfg = useRuntimeConfig();

  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('+91 ');
  const [email, setEmail] = useState('');
  const [destination, setDestination] = useState<string>(DEFAULT_DESTINATION);
  const [departureCity, setDepartureCity] = useState('');
  const [hotelOrLink, setHotelOrLink] = useState('');
  const [dates, setDates] = useState('');
  const [nights, setNights] = useState(4);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [budgetBand, setBudgetBand] = useState('');
  const [notes, setNotes] = useState('');
  const [consentToContact, setConsentToContact] = useState(false);
  const [companyWebsite, setCompanyWebsite] = useState(''); // honeypot

  const [prefillWarning, setPrefillWarning] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const inFlightRef = useRef(false);

  const [copiedPreview, setCopiedPreview] = useState(false);
  const [copiedSuccess, setCopiedSuccess] = useState(false);
  const [submitResult, setSubmitResult] =
    useState<EnquirySubmissionResult | null>(null);

  useEffect(() => {
    if (!prefill) return;

    if (prefill.mode) onChangeMode(prefill.mode);

    if (prefill.destination !== undefined && prefill.destination.trim() !== '') {
      const requested = prefill.destination.trim();
      if (FORM_DESTINATION_OPTIONS.includes(requested)) {
        setDestination(requested);
        setPrefillWarning('');
      } else {
        setDestination(ANOTHER_DESTINATION_LABEL);
        setPrefillWarning(
          `"${requested}" is outside our primary list — selected "Another destination" and added it to your notes.`
        );
        setNotes((prev) =>
          prev.includes(requested)
            ? prev
            : prev
              ? `Destination: ${requested}. ${prev}`
              : `Destination: ${requested}`
        );
      }
    }

    if (prefill.hotelOrLink !== undefined) {
      setHotelOrLink(prefill.hotelOrLink);
    }

    if (prefill.notes !== undefined && prefill.notes.trim() !== '') {
      setNotes(prefill.notes.trim());
    }

    setSubmitResult(null);
    setFormError('');
    setFieldErrors({});
  }, [prefill, onChangeMode]);

  const livePreviewMessage = useMemo(
    () =>
      formatQuoteMessage({
        name,
        destination,
        departureCity,
        mode: activeMode,
        hotelOrLink: activeMode === 'hotel' ? hotelOrLink : 'Help me choose',
        dates,
        nights,
        adults,
        children,
        budget: budgetBand,
        notes,
      }),
    [
      name,
      destination,
      departureCity,
      activeMode,
      hotelOrLink,
      dates,
      nights,
      adults,
      children,
      budgetBand,
      notes,
    ]
  );

  const validateClient = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    const cleanName = name.trim();
    const cleanDigits = whatsapp.replace(/[\s\-()+]/g, '');
    const cleanEmail = email.trim();
    const cleanHotel = hotelOrLink.trim();

    if (cleanName.length < 2) {
      errors.name = 'Please enter your name.';
    }
    if (!/^\d{10,15}$/.test(cleanDigits)) {
      errors.whatsapp = 'Please enter a valid 10 to 15 digit WhatsApp number.';
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      errors.email = 'Please enter a valid email address or leave blank.';
    }
    if (!destination) {
      errors.destination = 'Please select a destination.';
    }
    if (activeMode === 'hotel' && !cleanHotel) {
      errors.hotelOrLink = 'Enter a hotel name or paste a reference link.';
    } else if (
      activeMode === 'hotel' &&
      /^https?:\/\//i.test(cleanHotel) &&
      !/^https?:\/\/\S+\.\S+/i.test(cleanHotel)
    ) {
      errors.hotelOrLink = 'Enter a valid http:// or https:// reference link.';
    }
    if (!dates.trim()) {
      errors.dates = 'Please share your travel dates or flexible month.';
    }
    if (!Number.isInteger(nights) || nights < 1 || nights > 60) {
      errors.nights = 'Enter between 1 and 60 nights.';
    }
    if (!consentToContact) {
      errors.consentToContact =
        'Please confirm Finer Detours may contact you on WhatsApp/email about this enquiry.';
    }
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlightRef.current) return;

    const errors = validateClient();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setFormError('Please check the highlighted fields above.');
      return;
    }

    setFormError('');
    setSubmitting(true);
    inFlightRef.current = true;

    try {
      const result = await submitEnquiry({
        mode: activeMode,
        name,
        whatsapp,
        email,
        destination,
        departureCity,
        hotelOrLink: activeMode === 'hotel' ? hotelOrLink : '',
        dates,
        nights,
        adults,
        children,
        budgetBand,
        notes,
        consentToContact,
        companyWebsite,
      });

      if (!result.ok) {
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
        setFormError(
          result.error || 'Could not submit your request. Please try again.'
        );
        return;
      }

      setSubmitResult(result);
    } finally {
      setSubmitting(false);
      inFlightRef.current = false;
    }
  };

  const handleCopyText = async (text: string, which: 'preview' | 'success') => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === 'preview') {
        setCopiedPreview(true);
        window.setTimeout(() => setCopiedPreview(false), 2000);
      } else {
        setCopiedSuccess(true);
        window.setTimeout(() => setCopiedSuccess(false), 2000);
      }
    } catch {
      // Clipboard may be restricted in sandboxed browsers
    }
  };

  const handleReset = () => {
    setSubmitResult(null);
    setFieldErrors({});
    setFormError('');
    setPrefillWarning('');
    setDepartureCity('');
    setHotelOrLink('');
    setDates('');
    setNotes('');
    setConsentToContact(false);
  };

  const telHref = buildTelHref(runtimeCfg.whatsappDigits);

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="reveal-section bg-[var(--surface)] pb-24 pt-12 md:pb-16 lg:py-16"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Mumbai desk details, process chain, honest disclosure */}
          <div className="lg:col-span-4">
            <p className="text-[0.9375rem] text-[var(--teal)]">
              Quote request · Mumbai desk
            </p>
            <h2
              id="contact-heading"
              className="mt-1 font-serif text-[var(--ink)]"
            >
              Tell us where and when.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--ink-2)]">
              {runtimeCfg.responsePromise}
            </p>

            <div className="mt-5 space-y-2.5 border-y border-[var(--hairline)] py-4 text-[0.9375rem] text-[var(--ink-2)]">
              <p className="font-medium text-[var(--ink)]">
                {PROCESS_CHAIN_LINE}
              </p>
              <p>Based in Mumbai, India. No live rates or online checkout.</p>
              <p className="text-[var(--warm-grey)]">{runtimeCfg.howWeEarn}</p>
            </div>

            {runtimeCfg.whatsappDisplay && (
              <div className="mt-5 flex flex-wrap items-center gap-4 text-[0.9375rem]">
                {telHref && (
                  <a
                    href={telHref}
                    onClick={() => trackEvent('telephone_click', 'quote_section')}
                    className="inline-flex min-h-[44px] items-center gap-2 font-medium text-[var(--ink)] hover:text-[var(--forest)]"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    <span>Call {runtimeCfg.whatsappDisplay}</span>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Right: Single unified quote form */}
          <div className="rounded-[2px] border border-[var(--hairline)] bg-[var(--surface-warm)] p-5 sm:p-6 lg:col-span-8 lg:p-8">
            {submitResult ? (
              <div data-testid="quote-success" className="space-y-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-1 h-6 w-6 shrink-0 text-[var(--forest)]"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-serif text-2xl font-normal text-[var(--ink)]">
                      Request received · Ref {submitResult.referenceId}
                    </h3>
                    <p className="mt-1 text-base text-[var(--ink-2)]">
                      {runtimeCfg.responsePromise}
                    </p>
                  </div>
                </div>

                {/* Honest email status — never claims email sent if it failed or wasn't configured */}
                <div className="rounded-[2px] border border-[var(--hairline)] bg-[var(--canvas)] px-4 py-3 text-[0.9375rem] text-[var(--ink-2)]">
                  {submitResult.emailStatus?.ownerEmailSent ? (
                    <p>
                      Owner notification emailed.
                      {email.trim()
                        ? submitResult.emailStatus.customerAckSent
                          ? ` Confirmation emailed to ${email.trim()}.`
                          : ' Could not deliver your email acknowledgement — your reference ID above is saved.'
                        : ''}
                    </p>
                  ) : (
                    <p className="flex items-start gap-2 text-[var(--ink)]">
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                        aria-hidden="true"
                      />
                      <span>
                        {submitResult.emailStatus?.note ||
                          'Your request is saved with your reference ID, though email delivery did not complete. Please also send on WhatsApp below.'}
                      </span>
                    </p>
                  )}
                </div>

                {/* Exact submitted text repeated verbatim */}
                <div className="rounded-[2px] border border-[var(--forest)]/30 bg-[var(--surface)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline)] pb-2.5">
                    <p className="text-[0.9375rem] font-medium text-[var(--ink)]">
                      This exact text will be shared with Finer Detours
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopyText(
                          submitResult.canonicalMessage || livePreviewMessage,
                          'success'
                        )
                      }
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--hairline)] px-3 py-1 text-[0.875rem] font-medium text-[var(--ink)] hover:border-[var(--forest)] hover:text-[var(--forest)]"
                    >
                      {copiedSuccess ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{copiedSuccess ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre
                    data-testid="success-canonical-text"
                    className="mt-3 whitespace-pre-wrap break-words font-sans text-[0.9375rem] leading-relaxed text-[var(--ink)]"
                  >
                    {submitResult.canonicalMessage}
                  </pre>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {submitResult.whatsappUrl ? (
                    <a
                      href={submitResult.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="success-whatsapp-btn"
                      onClick={() =>
                        trackEvent('whatsapp_click', `success:${destination}`)
                      }
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[var(--forest)] px-6 py-2.5 text-base font-medium whitespace-nowrap text-[#FFFFFF] transition-colors hover:bg-[var(--forest-hover)]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Also send on WhatsApp</span>
                    </a>
                  ) : (
                    <p className="text-[0.9375rem] text-[var(--ink-2)]">
                      WhatsApp handoff link will appear once the owner sets{' '}
                      <code>WHATSAPP_NUMBER</code> in environment config. Use
                      Copy above in the meantime.
                    </p>
                  )}

                  <Button
                    variant="secondary"
                    type="button"
                    onClick={handleReset}
                  >
                    New request
                  </Button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => void handleSubmit(e)}
                noValidate
                className="space-y-4"
              >
                {/* Mode Toggle */}
                <div className="flex flex-col gap-3 border-b border-[var(--hairline)] pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[0.9375rem] font-medium text-[var(--ink)]">
                    How would you like to start?
                  </p>
                  <div
                    role="tablist"
                    aria-label="Quote request mode"
                    className="inline-flex rounded-[2px] border border-[var(--hairline)] bg-[var(--canvas)] p-0.5"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeMode === 'hotel'}
                      onClick={() => {
                        onChangeMode('hotel');
                        setFieldErrors((prev) => ({ ...prev, hotelOrLink: '' }));
                      }}
                      className={`min-h-[40px] rounded-[2px] px-4 py-1.5 text-[0.9375rem] font-medium whitespace-nowrap transition-colors ${
                        activeMode === 'hotel'
                          ? 'bg-[var(--forest)] text-[#FFFFFF]'
                          : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                      }`}
                    >
                      I Have a Hotel
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeMode === 'trip'}
                      onClick={() => {
                        onChangeMode('trip');
                        setFieldErrors((prev) => ({ ...prev, hotelOrLink: '' }));
                      }}
                      className={`min-h-[40px] rounded-[2px] px-4 py-1.5 text-[0.9375rem] font-medium whitespace-nowrap transition-colors ${
                        activeMode === 'trip'
                          ? 'bg-[var(--forest)] text-[#FFFFFF]'
                          : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                      }`}
                    >
                      Help Me Choose
                    </button>
                  </div>
                </div>

                {/* Honeypot spam field (hidden from users and assistive tech) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
                >
                  <label htmlFor="fd-company-website">Website</label>
                  <input
                    id="fd-company-website"
                    name="companyWebsite"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                  />
                </div>

                {prefillWarning && (
                  <p
                    role="status"
                    className="rounded-[2px] border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-[0.9375rem] text-amber-950"
                  >
                    {prefillWarning}
                  </p>
                )}

                {formError && (
                  <div
                    role="alert"
                    className="rounded-[2px] border border-red-300 bg-red-50 px-3.5 py-2.5 text-[0.9375rem] text-red-900"
                  >
                    {formError}
                  </div>
                )}

                {/* Row 1: Name & WhatsApp */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    id="quote-name"
                    label="Name *"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (fieldErrors.name)
                        setFieldErrors((p) => ({ ...p, name: '' }));
                    }}
                    placeholder="Your full name"
                    error={fieldErrors.name}
                  />
                  <Input
                    id="quote-whatsapp"
                    label="WhatsApp number *"
                    type="tel"
                    required
                    value={whatsapp}
                    onChange={(e) => {
                      setWhatsapp(e.target.value);
                      if (fieldErrors.whatsapp)
                        setFieldErrors((p) => ({ ...p, whatsapp: '' }));
                    }}
                    placeholder="+91 98XXXXXXXX"
                    error={fieldErrors.whatsapp}
                  />
                </div>

                {/* Row 2: Destination & Departure city */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <SelectField
                    id="quote-destination"
                    label="Destination *"
                    value={destination}
                    onChange={(e) => {
                      setDestination(e.target.value);
                      setPrefillWarning('');
                    }}
                    options={DESTINATION_SELECT_ITEMS}
                    error={fieldErrors.destination}
                  />
                  <SelectField
                    id="quote-departure-city"
                    label="Departure city (optional)"
                    value={departureCity}
                    onChange={(e) => setDepartureCity(e.target.value)}
                    options={DEPARTURE_CITY_ITEMS}
                  />
                </div>

                {/* Row 3: Email (optional) & Budget band (optional) */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    id="quote-email"
                    label="Email (optional)"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email)
                        setFieldErrors((p) => ({ ...p, email: '' }));
                    }}
                    placeholder="you@example.com"
                    hint="for your written quote"
                    error={fieldErrors.email}
                  />
                  <SelectField
                    id="quote-budget"
                    label="Budget band (optional)"
                    value={budgetBand}
                    onChange={(e) => setBudgetBand(e.target.value)}
                    options={BUDGET_BAND_OPTIONS}
                  />
                </div>

                {/* Conditional hotel field */}
                {activeMode === 'hotel' && (
                  <Input
                    id="quote-hotel-link"
                    label="Hotel name or reference link *"
                    required
                    value={hotelOrLink}
                    onChange={(e) => {
                      setHotelOrLink(e.target.value);
                      if (fieldErrors.hotelOrLink)
                        setFieldErrors((p) => ({ ...p, hotelOrLink: '' }));
                    }}
                    placeholder="Hotel name or https://... booking link"
                    error={fieldErrors.hotelOrLink}
                  />
                )}

                {/* Row 4: Dates & Nights */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                  <div className="sm:col-span-8">
                    <Input
                      id="quote-dates"
                      label="Dates or flexible month *"
                      required
                      value={dates}
                      onChange={(e) => {
                        setDates(e.target.value);
                        if (fieldErrors.dates)
                          setFieldErrors((p) => ({ ...p, dates: '' }));
                      }}
                      placeholder="e.g. 12–16 June, or Flexible in November"
                      error={fieldErrors.dates}
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <p className="mb-1.5 text-base font-medium text-[var(--ink)]">
                      Nights *
                    </p>
                    <Stepper
                      label="Nights"
                      value={nights}
                      min={1}
                      max={60}
                      onChange={setNights}
                    />
                    {fieldErrors.nights && (
                      <p role="alert" className="mt-1 text-base text-red-800">
                        {fieldErrors.nights}
                      </p>
                    )}
                  </div>
                </div>

                {/* Row 5: Adults & Children */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="mb-1.5 text-base font-medium text-[var(--ink)]">
                      Adults
                    </p>
                    <Stepper
                      label="Adults"
                      value={adults}
                      min={1}
                      max={30}
                      onChange={setAdults}
                    />
                  </div>
                  <div>
                    <p className="mb-1.5 text-base font-medium text-[var(--ink)]">
                      Children
                    </p>
                    <Stepper
                      label="Children"
                      value={children}
                      min={0}
                      max={20}
                      onChange={setChildren}
                    />
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label
                    htmlFor="quote-notes"
                    className="block text-base font-medium text-[var(--ink)]"
                  >
                    Notes (optional)
                  </label>
                  <textarea
                    id="quote-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Room view, breakfast preference, vegetarian or Jain meals, occasion, or online quote details to compare..."
                    className="mt-1.5 w-full rounded-[2px] border border-[var(--hairline)] bg-[var(--surface)] px-3.5 py-2.5 text-base text-[var(--ink)] placeholder:text-[var(--warm-grey)] hover:border-[var(--ink)]/30"
                  />
                </div>

                {/* Required Consent Checkbox (unchecked by default) */}
                <div>
                  <label
                    htmlFor="quote-consent"
                    className="flex min-h-[44px] cursor-pointer items-start gap-3 text-[0.9375rem] leading-snug text-[var(--ink)]"
                  >
                    <input
                      id="quote-consent"
                      type="checkbox"
                      checked={consentToContact}
                      onChange={(e) => {
                        setConsentToContact(e.target.checked);
                        if (fieldErrors.consentToContact)
                          setFieldErrors((p) => ({
                            ...p,
                            consentToContact: '',
                          }));
                      }}
                      aria-invalid={Boolean(fieldErrors.consentToContact)}
                      className="mt-1 h-5 w-5 shrink-0 accent-[var(--forest)]"
                    />
                    <span>
                      Finer Detours may contact me on WhatsApp/email about this
                      enquiry. (See{' '}
                      <button
                        type="button"
                        onClick={onOpenPrivacy}
                        className="text-[var(--forest)] underline underline-offset-4"
                      >
                        Privacy Policy
                      </button>
                      .)
                    </span>
                  </label>
                  {fieldErrors.consentToContact && (
                    <p
                      role="alert"
                      className="mt-1 text-[0.9375rem] text-red-800"
                    >
                      {fieldErrors.consentToContact}
                    </p>
                  )}
                </div>

                {/* Live verbatim preview callout box directly above submit button */}
                <div className="rounded-[2px] border border-[var(--forest)]/30 bg-[var(--surface)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline)] pb-2.5">
                    <p className="text-[0.9375rem] font-medium text-[var(--ink)]">
                      This exact text will be shared with Finer Detours
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopyText(livePreviewMessage, 'preview')
                      }
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--hairline)] px-3 py-1 text-[0.875rem] font-medium text-[var(--ink)] hover:border-[var(--forest)] hover:text-[var(--forest)]"
                    >
                      {copiedPreview ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{copiedPreview ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre
                    data-testid="live-exact-text"
                    className="mt-3 whitespace-pre-wrap break-words font-sans text-[0.9375rem] leading-relaxed text-[var(--ink)]"
                  >
                    {livePreviewMessage}
                  </pre>
                </div>

                <div className="pt-1">
                  <Button
                    variant="primary"
                    type="submit"
                    loading={submitting}
                    data-testid="quote-submit-btn"
                    className="w-full sm:w-auto"
                  >
                    {submitting ? 'Saving your request…' : 'Request my quote'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
