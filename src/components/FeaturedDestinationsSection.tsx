import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  DESTINATION_GROUPS,
  type DestinationGroupLabel,
} from '../../shared/quoteMessage';
import { DESTINATION_GUIDES, FEATURED_DESTINATIONS } from '../config/content';
import type { DestinationGuide, DestinationId } from '../types';
import { EditorialCarousel } from './ui/EditorialCarousel';
import { ResponsivePhoto } from './ui/ResponsivePhoto';

interface FeaturedDestinationsSectionProps {
  onCheckDates: (destinationName: string) => void;
  onOpenGuide: (guide: DestinationGuide) => void;
}

type GroupFilter = 'all' | DestinationGroupLabel;

export const FeaturedDestinationsSection: React.FC<
  FeaturedDestinationsSectionProps
> = ({ onCheckDates, onOpenGuide }) => {
  const [activeGroup, setActiveGroup] = useState<GroupFilter>('all');

  const visibleCards =
    activeGroup === 'all'
      ? FEATURED_DESTINATIONS
      : FEATURED_DESTINATIONS.filter((item) => item.groupLabel === activeGroup);

  const handleOpenGuideById = (id: DestinationId) => {
    const guide = DESTINATION_GUIDES.find((g) => g.id === id);
    if (guide) onOpenGuide(guide);
  };

  return (
    <section
      id="destinations"
      aria-labelledby="destinations-heading"
      className="reveal-section border-b border-[var(--hairline)] bg-[var(--canvas)] py-10 lg:py-14"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[0.9375rem] text-[var(--teal)]">
              Curated for Indian travellers
            </p>
            <h2
              id="destinations-heading"
              className="mt-1 font-serif text-[var(--ink)]"
            >
              Where we plan most often.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter destinations by collection"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-[var(--hairline)] pb-1"
          >
            {(['all', ...DESTINATION_GROUPS] as const).map((group) => {
              const selected = activeGroup === group;
              const label = group === 'all' ? 'All' : group;
              return (
                <button
                  key={group}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveGroup(group)}
                  className={`-mb-[5px] min-h-[44px] border-b-2 pb-1.5 text-[0.9375rem] font-medium whitespace-nowrap transition-colors ${
                    selected
                      ? 'border-[var(--forest)] text-[var(--forest)]'
                      : 'border-transparent text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-7">
          <EditorialCarousel
            ariaLabel="Destinations carousel"
            resetKey={activeGroup}
            testId="destinations-grid"
          >
            {visibleCards.map((item) => (
              <article
                key={item.id}
                data-destination-card={item.name}
                className="group flex w-[80vw] max-w-[300px] shrink-0 snap-start flex-col border-b border-[var(--hairline)] pb-4 sm:w-[44vw] lg:w-[270px]"
              >
                <button
                  type="button"
                  onClick={() => onCheckDates(item.name)}
                  aria-label={`Check dates for ${item.name}`}
                  className="block w-full overflow-hidden rounded-[2px] bg-[var(--stone)] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forest)]"
                >
                  <ResponsivePhoto
                    asset={item.imageAsset}
                    aspectClass="aspect-[3/4]"
                    sizes="(max-width: 639px) 80vw, (max-width: 1023px) 44vw, 270px"
                    imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    labelFallback={item.name}
                  />
                </button>

                <p className="mt-3 text-[0.8125rem] font-medium text-[var(--teal)]">
                  {item.groupLabel}
                </p>

                <h3 className="mt-0.5 font-serif text-2xl font-normal text-[var(--ink)]">
                  {item.name}
                </h3>

                <p className="mt-1.5 flex-1 text-[0.9375rem] leading-relaxed text-[var(--ink-2)]">
                  {item.evocativeLine}
                </p>

                <p className="mt-2.5 text-[0.875rem] text-[var(--warm-grey)] tabular-nums">
                  Best window: {item.bestWindow}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onCheckDates(item.name)}
                    data-testid={`check-dates-${item.id}`}
                    className="group/btn inline-flex min-h-[44px] items-center gap-1.5 text-[0.9375rem] font-medium text-[var(--forest)] underline decoration-[var(--forest)]/40 underline-offset-4 hover:decoration-[var(--forest)]"
                  >
                    <span>Check my dates</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-150 group-hover/btn:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenGuideById(item.id)}
                    className="inline-flex min-h-[44px] items-center text-[0.875rem] text-[var(--ink-2)] hover:text-[var(--forest)] hover:underline underline-offset-4"
                  >
                    Guide
                  </button>
                </div>
              </article>
            ))}
          </EditorialCarousel>
        </div>

        <p className="mt-5 text-[0.9375rem] leading-relaxed text-[var(--ink-2)]">
          Also on request: Vietnam, Sri Lanka, Europe, USA, Canada, Australia
          and beyond.
        </p>
      </div>
    </section>
  );
};
