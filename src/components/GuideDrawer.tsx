import React, { useEffect, useRef } from 'react';
import { ArrowRight, ExternalLink, X } from 'lucide-react';
import type { DestinationGuide } from '../types';
import { Button } from './ui/Primitives';
import { ResponsivePhoto } from './ui/ResponsivePhoto';

interface GuideDrawerProps {
  guide: DestinationGuide | null;
  onClose: () => void;
  onCheckDates: (destinationName: string) => void;
}

export const GuideDrawer: React.FC<GuideDrawerProps> = ({
  guide,
  onClose,
  onCheckDates,
}) => {
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!guide) return;

    const triggerElement = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const appShell = document.getElementById('public-app-shell');
    if (appShell) appShell.setAttribute('inert', '');

    const focusFirst = () => {
      const container = drawerRef.current;
      if (!container) return;
      const focusable = container.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length > 0) focusable[0].focus();
      else container.focus();
    };
    const timer = window.setTimeout(focusFirst, 20);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      if (appShell) appShell.removeAttribute('inert');
      window.removeEventListener('keydown', handleKeyDown);
      triggerElement?.focus?.();
    };
  }, [guide, onClose]);

  if (!guide) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-drawer-title"
      className="fixed inset-0 z-50 flex items-end justify-end bg-[#1A1A1A]/55 md:items-stretch"
      onClick={onClose}
    >
      <div
        ref={drawerRef}
        tabIndex={-1}
        className="flex h-[92svh] w-full flex-col rounded-t-[10px] bg-[var(--canvas)] shadow-2xl md:h-full md:max-w-[560px] md:rounded-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="flex justify-center bg-[var(--surface)] pt-2.5 md:hidden"
        >
          <span className="h-1 w-10 rounded-full bg-[var(--ink)]/20" />
        </div>

        <div className="flex items-center justify-between border-b border-[var(--hairline)] bg-[var(--surface)] px-5 py-3.5 sm:px-6">
          <div>
            <p className="text-[0.875rem] text-[var(--teal)]">
              {guide.groupLabel} · {guide.recommendedNights}
            </p>
            <h2
              id="guide-drawer-title"
              className="font-serif text-2xl font-normal text-[var(--ink)]"
            >
              {guide.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${guide.name} guide`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--hairline)] text-[var(--ink)] hover:border-[var(--forest)] hover:text-[var(--forest)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="relative">
            <ResponsivePhoto
              asset={guide.heroImage}
              aspectClass="aspect-[16/9] rounded-none"
              sizes="560px"
              labelFallback={guide.name}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A1A1A]/78 via-[#1A1A1A]/15 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
              <p className="font-serif text-3xl text-[#FFFFFF]">{guide.name}</p>
            </div>
          </div>

          <div className="space-y-6 p-5 sm:p-7">
            <p className="font-serif text-xl italic leading-relaxed text-[var(--ink)]">
              {guide.editorialIntro}
            </p>

            <dl className="divide-y divide-[var(--hairline)] border-y border-[var(--hairline)] text-base">
              <div className="py-3.5">
                <dt className="font-medium text-[var(--ink)]">Best window</dt>
                <dd className="mt-1 text-[var(--ink-2)]">
                  {guide.bestWindow} — {guide.bestTime.summary}
                </dd>
              </div>

              <div className="py-3.5">
                <dt className="font-medium text-[var(--ink)]">
                  Suggested pacing
                </dt>
                <dd className="mt-1 text-[var(--ink-2)]">
                  {guide.overview.recommendedNights}.{' '}
                  {guide.overview.logicalRoute}
                </dd>
              </div>

              <div className="py-3.5">
                <dt className="font-medium text-[var(--ink)]">
                  Departure cities from India
                </dt>
                <dd className="mt-1 text-[var(--ink-2)]">
                  {guide.visaAndPractical.indianDepartureNote}
                </dd>
              </div>

              <div className="py-3.5">
                <dt className="font-medium text-[var(--ink)]">
                  Vegetarian &amp; Jain meals
                </dt>
                <dd className="mt-1 text-[var(--ink-2)]">
                  {guide.visaAndPractical.dietaryNote}
                </dd>
              </div>
            </dl>

            <div>
              <h3 className="font-serif text-xl font-normal text-[var(--ink)]">
                Stays we favour
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-base text-[var(--ink-2)]">
                {guide.hotelsAndStays.categories.map((cat) => (
                  <li key={cat} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 text-[var(--forest)]"
                    >
                      ·
                    </span>
                    <span>{cat}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-[var(--ink-2)]">
                {guide.hotelsAndStays.areaGuidance}
              </p>
              <p className="mt-2 text-[0.875rem] text-[var(--warm-grey)]">
                {guide.hotelsAndStays.note}
              </p>
            </div>

            <div className="border-t border-[var(--hairline)] pt-4 text-[0.9375rem] text-[var(--ink-2)]">
              <p className="font-medium text-[var(--ink)]">
                Visa &amp; entry note
              </p>
              <p className="mt-1">{guide.visaAndPractical.summary}</p>
              <p className="mt-2 text-[0.875rem] text-[var(--warm-grey)]">
                {guide.visaAndPractical.officialDisclaimer}
              </p>
              {guide.visaAndPractical.officialSources.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-4">
                  {guide.visaAndPractical.officialSources.map((src) => (
                    <a
                      key={src.url}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-1.5 font-medium text-[var(--forest)] underline decoration-[var(--forest)]/40 underline-offset-4 hover:decoration-[var(--forest)]"
                    >
                      <span>{src.label}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-[var(--hairline)] bg-[var(--surface)] px-5 py-4 sm:px-6">
          <Button
            variant="primary"
            type="button"
            onClick={() => {
              const name = guide.name;
              onClose();
              onCheckDates(name);
            }}
            className="w-full"
          >
            <span>Check my dates for {guide.name}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
};
