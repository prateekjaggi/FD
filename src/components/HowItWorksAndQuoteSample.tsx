import React, { useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import type { QuoteMode } from '../../shared/quoteMessage';
import {
  GST_PAYMENT_FAQS,
  LIKE_FOR_LIKE_DIFFERENTIATOR,
  PERKS_POLICY_LINE,
  PLANNING_SERVICES,
  PROCESS_CHAIN_LINE,
} from '../config/content';
import { useRuntimeConfig } from '../config/runtimeConfig';

interface HowItWorksAndQuoteSampleProps {
  onSelectMode: (mode: QuoteMode) => void;
}

const STEPS = [
  {
    num: '01',
    title: 'Share your hotel or brief',
    detail:
      'Send a hotel name, booking link, or simply destination, dates, travellers, and room preferences.',
  },
  {
    num: '02',
    title: 'We run a free like-for-like check',
    detail:
      'We compare the same room category, breakfast, taxes, and cancellation terms manually — no live feeds.',
  },
  {
    num: '03',
    title: 'Decide on WhatsApp in writing',
    detail:
      'Confirm only if our written quote fits your trip. If the online platform is better, we tell you honestly.',
  },
] as const;

export const HowItWorksAndQuoteSample: React.FC<
  HowItWorksAndQuoteSampleProps
> = ({ onSelectMode }) => {
  const { responsePromise, howWeEarn } = useRuntimeConfig();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="reveal-section border-b border-[var(--hairline)] bg-[var(--surface)] py-12 lg:py-16"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left: 3-step editorial process + honest differentiator */}
          <div className="lg:col-span-6">
            <p className="text-[0.9375rem] text-[var(--teal)]">How it works</p>
            <h2
              id="how-it-works-heading"
              className="mt-1 font-serif text-[var(--ink)]"
            >
              Sourced personally, never automated.
            </h2>

            <p className="mt-4 border-l-2 border-[var(--forest)] pl-4 text-base leading-relaxed text-[var(--ink)]">
              {LIKE_FOR_LIKE_DIFFERENTIATOR}
            </p>

            <ol className="mt-6 divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
              {STEPS.map((step) => (
                <li
                  key={step.num}
                  className="grid grid-cols-[2.25rem_1fr] gap-3 py-4"
                >
                  <span className="pt-0.5 text-[0.9375rem] font-medium text-[var(--teal)] tabular-nums">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="font-serif text-xl font-normal text-[var(--ink)]">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-[0.9375rem] leading-relaxed text-[var(--ink-2)]">
                      {step.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-5 space-y-2 text-[0.9375rem] leading-relaxed text-[var(--ink-2)]">
              <p className="font-medium text-[var(--ink)]">
                {PROCESS_CHAIN_LINE}
              </p>
              <p>{responsePromise}</p>
              <p className="text-[var(--warm-grey)]">{howWeEarn}</p>
              <p className="text-[var(--warm-grey)]">{PERKS_POLICY_LINE}</p>
            </div>
          </div>

          {/* Right: Sample WhatsApp Quote (Zero prices, zero unverified perks) */}
          <div className="lg:col-span-6">
            <div className="rounded-[2px] border border-[var(--hairline)] bg-[var(--canvas)] p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--hairline)] pb-3">
                <p className="font-serif text-lg text-[var(--ink)]">
                  Sample WhatsApp quote
                </p>
                <p className="text-[0.8125rem] text-[var(--warm-grey)]">
                  Illustrative format · No live prices
                </p>
              </div>

              <div className="mt-4 space-y-3">
                <div className="ml-auto max-w-[90%] rounded-[2px] bg-[var(--stone)] px-4 py-3 text-[0.9375rem] leading-relaxed text-[var(--ink)]">
                  <p className="text-[0.75rem] font-medium text-[var(--ink-2)]">
                    You
                  </p>
                  <p className="mt-0.5">
                    Looking at 4 nights in Singapore for 2 adults &amp; 1 child
                    in June. We found a Marina Bay room online with breakfast —
                    can you check like-for-like?
                  </p>
                </div>

                <div className="mr-auto max-w-[95%] rounded-[2px] border border-[var(--hairline)] bg-[var(--surface)] px-4 py-3.5 text-[0.9375rem] leading-relaxed text-[var(--ink)]">
                  <p className="text-[0.75rem] font-medium text-[var(--forest)]">
                    Finer Detours · Mumbai
                  </p>
                  <p className="mt-1 font-medium text-[var(--ink)]">
                    Side-by-side comparison for your exact room &amp; dates
                  </p>
                  <div className="mt-2.5 space-y-2 border-t border-[var(--hairline)] pt-2.5 text-[0.875rem] text-[var(--ink-2)]">
                    <p>
                      <span className="font-medium text-[var(--ink)]">
                        Option A · Same room &amp; breakfast terms
                      </span>{' '}
                      — Written total including taxes, extra bed policy, and
                      cancellation deadline shared before you decide.
                    </p>
                    <p>
                      <span className="font-medium text-[var(--ink)]">
                        Option B · Nearby calmer alternative
                      </span>{' '}
                      — Comparable location with MRT access and vegetarian
                      dining nearby, if helpful.
                    </p>
                  </div>
                  <p className="mt-2.5 border-t border-[var(--hairline)] pt-2 text-[0.8125rem] text-[var(--warm-grey)]">
                    {PERKS_POLICY_LINE}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onSelectMode('hotel')}
                  className="group inline-flex min-h-[44px] items-center gap-1.5 text-[0.9375rem] font-medium text-[var(--forest)] underline decoration-[var(--forest)]/40 underline-offset-4 hover:decoration-[var(--forest)]"
                >
                  <span>Check my dates</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
                <span className="text-[0.8125rem] text-[var(--warm-grey)]">
                  No obligation · Mumbai desk
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Minimal Services strip (supplier names kept internal) */}
        <div
          id="services"
          aria-labelledby="services-heading"
          className="mt-10 border-t border-[var(--hairline)] pt-8 lg:mt-12 lg:pt-10"
        >
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h3
              id="services-heading"
              className="font-serif text-xl font-normal text-[var(--ink)]"
            >
              What we arrange
            </h3>
            <p className="text-[0.875rem] text-[var(--warm-grey)]">
              Sourced personally through vetted travel partners, confirmed in writing.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-10">
            {PLANNING_SERVICES.map((column) => (
              <div
                key={column.group}
                className="border-t border-[var(--hairline)] pt-4"
              >
                <h4 className="font-serif text-lg font-normal text-[var(--ink)]">
                  {column.group}
                </h4>
                <dl className="mt-3 space-y-2 text-[0.9375rem] leading-relaxed">
                  {column.items.map((item) => (
                    <div
                      key={item.label}
                      className="grid grid-cols-1 gap-0.5 sm:grid-cols-[8.5rem_1fr] sm:gap-3"
                    >
                      <dt className="font-medium text-[var(--ink)]">
                        {item.label}
                      </dt>
                      <dd className="text-[var(--ink-2)]">{item.detail}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </div>

        {/* GST invoicing & payment flow FAQ */}
        <div
          id="faq"
          aria-labelledby="faq-heading"
          className="mt-10 border-t border-[var(--hairline)] pt-8 lg:mt-12 lg:pt-10"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="text-[0.9375rem] text-[var(--teal)]">
                Before you pay
              </p>
              <h3
                id="faq-heading"
                className="mt-1 font-serif text-xl font-normal text-[var(--ink)]"
              >
                Payments, GST &amp; terms
              </h3>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-[var(--ink-2)]">
                Straight answers on invoicing, taxes, and cancellations before
                any money changes hands.
              </p>
            </div>

            <div className="divide-y divide-[var(--hairline)] border-y border-[var(--hairline)] lg:col-span-8">
              {GST_PAYMENT_FAQS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={item.question}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="flex min-h-[52px] w-full items-center justify-between gap-4 py-3.5 text-left text-base font-medium text-[var(--ink)] hover:text-[var(--forest)]"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[var(--warm-grey)] transition-transform duration-150 ${
                          isOpen ? 'rotate-180 text-[var(--forest)]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-4 pr-6 text-[0.9375rem] leading-relaxed text-[var(--ink-2)]">
                        {item.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
