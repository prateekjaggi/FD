import React, { useEffect, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { EDITORIAL_STAYS, PERKS_POLICY_LINE } from '../config/content';
import type { EditorialStayItem, StayGroupFilter } from '../types';
import { EditorialCarousel } from './ui/EditorialCarousel';
import { Button } from './ui/Primitives';
import { ResponsivePhoto } from './ui/ResponsivePhoto';

interface EditorialStaysSectionProps {
  onRequestStayQuote: (stay: EditorialStayItem) => void;
  onDrawerToggle?: (open: boolean) => void;
}

const STAY_TABS: Array<{ id: StayGroupFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'international', label: 'International favourites' },
  { id: 'india', label: 'India, done properly' },
];

export const EditorialStaysSection: React.FC<EditorialStaysSectionProps> = ({
  onRequestStayQuote,
  onDrawerToggle,
}) => {
  const [filter, setFilter] = useState<StayGroupFilter>('all');
  const [activeStay, setActiveStay] = useState<EditorialStayItem | null>(null);

  const visibleStays =
    filter === 'all'
      ? EDITORIAL_STAYS
      : EDITORIAL_STAYS.filter((s) => s.groupFilter === filter);

  useEffect(() => {
    onDrawerToggle?.(Boolean(activeStay));
    if (!activeStay) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveStay(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [activeStay, onDrawerToggle]);

  return (
    <section
      id="stays"
      aria-labelledby="stays-heading"
      className="reveal-section border-b border-[var(--hairline)] bg-[var(--surface-warm)] py-12 lg:py-16"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[0.9375rem] text-[var(--teal)]">
              Editorial stays
            </p>
            <h2 id="stays-heading" className="mt-1 font-serif text-[var(--ink)]">
              Selected stays, quoted on request.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter editorial stays"
            className="flex flex-wrap items-center gap-5 border-b border-[var(--hairline)] pb-1"
          >
            {STAY_TABS.map((tab) => {
              const selected = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setFilter(tab.id)}
                  className={`-mb-[5px] min-h-[44px] border-b-2 pb-1.5 text-[0.9375rem] font-medium whitespace-nowrap transition-colors ${
                    selected
                      ? 'border-[var(--forest)] text-[var(--forest)]'
                      : 'border-transparent text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-3 text-[0.9375rem] text-[var(--warm-grey)]">
          {PERKS_POLICY_LINE}
        </p>

        <div className="mt-7">
          <EditorialCarousel
            ariaLabel="Editorial stays carousel"
            resetKey={filter}
            testId="editorial-stays-carousel"
          >
            {visibleStays.map((stay) => (
              <article
                key={stay.id}
                className="group flex w-[84vw] max-w-[380px] shrink-0 snap-start flex-col lg:w-[360px]"
              >
                <button
                  type="button"
                  onClick={() => setActiveStay(stay)}
                  aria-label={`View stay brief for ${stay.title}`}
                  className="block w-full overflow-hidden rounded-[2px] bg-[var(--stone)] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forest)]"
                >
                  <ResponsivePhoto
                    asset={stay.imageAsset}
                    aspectClass="aspect-[4/3]"
                    sizes="(max-width: 639px) 84vw, 360px"
                    imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    labelFallback={stay.title}
                  />
                </button>

                <div className="mt-3.5 flex flex-1 flex-col">
                  <p className="text-[0.875rem] text-[var(--teal)]">
                    {stay.location}
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-normal text-[var(--ink)]">
                    <button
                      type="button"
                      onClick={() => setActiveStay(stay)}
                      className="text-left hover:underline underline-offset-4"
                    >
                      {stay.title}
                    </button>
                  </h3>
                  <p className="mt-1 line-clamp-2 text-[0.9375rem] leading-relaxed text-[var(--ink-2)]">
                    {stay.description}
                  </p>

                  <div className="mt-auto flex items-center justify-between border-t border-[var(--hairline)] pt-3 text-[0.875rem]">
                    <span className="text-[var(--warm-grey)] tabular-nums">
                      {stay.idealLength} · On request
                    </span>
                    <button
                      type="button"
                      onClick={() => onRequestStayQuote(stay)}
                      className="inline-flex min-h-[44px] items-center gap-1 font-medium text-[var(--forest)] hover:underline underline-offset-4"
                    >
                      <span>Check my dates</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </EditorialCarousel>
        </div>
      </div>

      {activeStay && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="stay-drawer-title"
          className="fixed inset-0 z-50 flex justify-end bg-[#141716]/55"
          onClick={() => setActiveStay(null)}
        >
          <div
            className="flex h-full w-full max-w-lg flex-col bg-[var(--surface)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--hairline)] px-6 py-4">
              <div>
                <p className="text-[0.875rem] text-[var(--teal)]">
                  {activeStay.location} · {activeStay.bestMonths}
                </p>
                <h3
                  id="stay-drawer-title"
                  className="mt-0.5 font-serif text-2xl text-[var(--ink)]"
                >
                  {activeStay.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveStay(null)}
                aria-label="Close stay brief"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--hairline)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              <ResponsivePhoto
                asset={activeStay.imageAsset}
                aspectClass="aspect-[4/3]"
                sizes="500px"
                labelFallback={activeStay.title}
              />

              <p className="text-base leading-relaxed text-[var(--ink)]">
                {activeStay.description}
              </p>

              <dl className="divide-y divide-[var(--hairline)] border-y border-[var(--hairline)] text-[0.9375rem]">
                <div className="py-3">
                  <dt className="font-medium text-[var(--ink)]">Best window</dt>
                  <dd className="mt-0.5 text-[var(--ink-2)] tabular-nums">
                    {activeStay.bestMonths} · Typical stay {activeStay.idealLength}
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="font-medium text-[var(--ink)]">
                    Planning note
                  </dt>
                  <dd className="mt-0.5 text-[var(--ink-2)]">
                    {activeStay.neighbourhoodNote}
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="font-medium text-[var(--ink)]">
                    Inclusions &amp; perks
                  </dt>
                  <dd className="mt-0.5 text-[var(--ink-2)]">
                    {activeStay.perksLine}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-[var(--hairline)] bg-[var(--surface-warm)] p-5">
              <Button
                variant="primary"
                type="button"
                onClick={() => {
                  const chosen = activeStay;
                  setActiveStay(null);
                  onRequestStayQuote(chosen);
                }}
                className="w-full sm:w-auto"
              >
                Check my dates
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
