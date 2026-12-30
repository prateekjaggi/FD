import React from 'react';
import { Instagram, MessageCircle, Phone } from 'lucide-react';
import { PROCESS_CHAIN_LINE } from '../config/content';
import { IMAGES_MANIFEST } from '../config/media';
import { useRuntimeConfig } from '../config/runtimeConfig';
import { trackEvent } from '../utils/analytics';
import { buildDirectWhatsappUrl, buildTelHref } from '../utils/formatters';
import { Logo } from './ui/Logo';
import { Modal } from './ui/Primitives';

export type FooterModalType = 'privacy' | 'terms' | 'credits' | null;

interface FooterAndOverlaysProps {
  onNavigateSection: (sectionId: string) => void;
  activeModal: FooterModalType;
  onChangeModal: (modal: FooterModalType) => void;
  hideStickyBar?: boolean;
}

export const FooterAndOverlays: React.FC<FooterAndOverlaysProps> = ({
  onNavigateSection,
  activeModal,
  onChangeModal,
  hideStickyBar = false,
}) => {
  const runtimeCfg = useRuntimeConfig();
  const directWa = buildDirectWhatsappUrl(
    runtimeCfg.whatsappDigits,
    'Hello Finer Detours, I would like a quote.'
  );
  const telHref = buildTelHref(runtimeCfg.whatsappDigits);

  return (
    <>
      <footer className="border-t border-[var(--hairline)] bg-[var(--stone)] pb-24 pt-9 text-[var(--ink)] md:pb-10 lg:py-12">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 border-b border-[var(--hairline)] pb-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <Logo tone="light" markSize={26} size="lg" />
              <p className="mt-3 max-w-[40ch] text-base leading-relaxed text-[var(--ink-2)]">
                Personal hotel sourcing and trip planning from Mumbai, India.{' '}
                {PROCESS_CHAIN_LINE}.
              </p>
              <p className="mt-2.5 max-w-[44ch] text-[0.875rem] text-[var(--warm-grey)]">
                {runtimeCfg.howWeEarn}
              </p>
            </div>

            <div className="md:col-span-4">
              <p className="text-[0.9375rem] font-medium text-[var(--ink)]">
                Connect
              </p>
              <div className="mt-3 flex flex-col gap-1.5 text-base">
                {directWa && (
                  <a
                    href={directWa}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent('whatsapp_click', 'footer')}
                    className="inline-flex min-h-[44px] items-center gap-2 font-medium text-[var(--forest)] underline decoration-[var(--forest)]/40 underline-offset-4 hover:decoration-[var(--forest)]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>
                      WhatsApp {runtimeCfg.whatsappDisplay || 'Finer Detours'}
                    </span>
                  </a>
                )}

                {telHref && (
                  <a
                    href={telHref}
                    onClick={() => trackEvent('telephone_click', 'footer')}
                    className="inline-flex min-h-[44px] items-center gap-2 font-medium text-[var(--ink)] hover:text-[var(--forest)]"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    <span>Call {runtimeCfg.whatsappDisplay}</span>
                  </a>
                )}

                <a
                  href={runtimeCfg.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 font-medium text-[var(--ink)] hover:text-[var(--forest)]"
                >
                  <Instagram className="h-4 w-4" aria-hidden="true" />
                  <span>Instagram {runtimeCfg.instagramHandle}</span>
                </a>
              </div>
            </div>

            <div className="md:col-span-3">
              <p className="text-[0.9375rem] font-medium text-[var(--ink)]">
                Explore
              </p>
              <ul className="mt-3 space-y-1 text-base text-[var(--ink-2)]">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('destinations')}
                    className="min-h-[44px] text-left hover:text-[var(--forest)]"
                  >
                    Destinations
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('how-it-works')}
                    className="min-h-[44px] text-left hover:text-[var(--forest)]"
                  >
                    How It Works
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('stays')}
                    className="min-h-[44px] text-left hover:text-[var(--forest)]"
                  >
                    Editorial Stays
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('contact')}
                    className="min-h-[44px] text-left hover:text-[var(--forest)]"
                  >
                    Request a Quote
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-4 text-[0.9375rem] text-[var(--ink-2)] sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} Finer Detours · Mumbai, India</p>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <button
                type="button"
                onClick={() => onChangeModal('privacy')}
                className="min-h-[44px] hover:text-[var(--forest)] hover:underline underline-offset-4"
              >
                Privacy
              </button>
              <button
                type="button"
                onClick={() => onChangeModal('terms')}
                className="min-h-[44px] hover:text-[var(--forest)] hover:underline underline-offset-4"
              >
                Terms
              </button>
              <button
                type="button"
                onClick={() => onChangeModal('credits')}
                className="min-h-[44px] hover:text-[var(--forest)] hover:underline underline-offset-4"
              >
                Photography Credits
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Bar — hidden when overlays open OR when #contact form is in view */}
      {!hideStickyBar && (
        <div
          data-testid="mobile-sticky-bar"
          style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
          className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--hairline)] bg-[var(--canvas)]/95 px-3 pt-2 backdrop-blur-md md:hidden"
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigateSection('contact')}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full bg-[var(--forest)] px-4 py-2 text-base font-medium whitespace-nowrap text-[#FFFFFF]"
            >
              Check my dates
            </button>
            {directWa && (
              <a
                href={directWa}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', 'mobile_sticky')}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[var(--forest)] px-4 py-2 text-base font-medium whitespace-nowrap text-[var(--forest)]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      )}

      <Modal
        open={activeModal === 'privacy'}
        onClose={() => onChangeModal(null)}
        title="Privacy Policy"
      >
        <div className="space-y-3 text-base leading-relaxed text-[var(--ink-2)]">
          <p>
            <strong className="font-medium text-[var(--ink)]">
              1. Lead storage.
            </strong>{' '}
            When you submit the quote form with your consent, Finer Detours
            stores your name, WhatsApp number, optional email, destination,
            hotel/link, dates, nights, traveller count, budget band, notes, and
            generated reference ID (FD-YYYYMMDD-XXXX) in a protected server-side
            database solely to prepare and follow up on your quote.
          </p>
          <p>
            <strong className="font-medium text-[var(--ink)]">
              2. Owner email notification &amp; acknowledgement.
            </strong>{' '}
            Submitted enquiry fields are emailed to the Finer Detours team so a
            planner can respond. If you provide an email address, we send an
            acknowledgement containing your reference ID and a copy of your
            request. When email delivery is unavailable, your lead remains saved
            without falsely confirming email delivery.
          </p>
          <p>
            <strong className="font-medium text-[var(--ink)]">
              3. WhatsApp handoff.
            </strong>{' '}
            Clicking &ldquo;Also send on WhatsApp&rdquo; opens WhatsApp on your
            device with the exact request text pre-filled. Nothing is sent on
            WhatsApp until you tap Send yourself. Messages sent on WhatsApp are
            governed by WhatsApp&apos;s own privacy terms.
          </p>
          <p>
            <strong className="font-medium text-[var(--ink)]">
              4. Retention &amp; deletion.
            </strong>{' '}
            Enquiry records are retained only as long as reasonably needed to
            handle your travel request, follow-up quotes, or applicable legal
            accounting records. You may ask us to access, correct, or delete
            your stored enquiry at any time by replying to our WhatsApp or email
            with your reference ID. We never sell or share client details with
            third-party marketers.
          </p>
        </div>
      </Modal>

      <Modal
        open={activeModal === 'terms'}
        onClose={() => onChangeModal(null)}
        title="Terms of Service"
      >
        <div className="space-y-3 text-base leading-relaxed text-[var(--ink-2)]">
          <p>
            Finer Detours is a Mumbai-based personal hotel sourcing and trip
            planning service. This website displays no live prices and does not
            process automated bookings or online payments.
          </p>
          <p>
            Every confirmed stay follows a clear sequence:{' '}
            <strong className="font-medium text-[var(--ink)]">
              {PROCESS_CHAIN_LINE}
            </strong>
            . Room availability, taxes, breakfast, meal requests, and
            cancellation deadlines are confirmed in writing before any payment
            is requested.
          </p>
          <p>
            Perks may be available on eligible stays; exact inclusions confirmed
            with your quote. {runtimeCfg.howWeEarn}
          </p>
        </div>
      </Modal>

      <Modal
        open={activeModal === 'credits'}
        onClose={() => onChangeModal(null)}
        title="Photography Credits"
      >
        <div className="divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
          {IMAGES_MANIFEST.map((entry) => (
            <div key={entry.id} className="py-3">
              <p className="text-base font-medium text-[var(--ink)]">
                {entry.usedOn}
              </p>
              <p className="mt-1 text-[0.9375rem] text-[var(--ink-2)]">
                {entry.attribution} · {entry.licence} ({entry.filename})
              </p>
            </div>
          ))}
        </div>
      </Modal>
    </>
  );
};
