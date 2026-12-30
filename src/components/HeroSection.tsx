import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { QuoteMode } from '../../shared/quoteMessage';
import {
  LIKE_FOR_LIKE_DIFFERENTIATOR,
  PROCESS_CHAIN_LINE,
} from '../config/content';
import { MEDIA_ASSETS } from '../config/media';
import { ResponsivePhoto } from './ui/ResponsivePhoto';

interface HeroSectionProps {
  onSelectMode: (mode: QuoteMode) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onSelectMode }) => {
  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-[68svh] flex-col justify-end overflow-hidden bg-[#1A1A1A] sm:min-h-[72svh]"
    >
      <div className="animate-hero-zoom absolute inset-0 -z-20">
        <ResponsivePhoto
          asset={MEDIA_ASSETS.heroDesktop}
          mobileAsset={MEDIA_ASSETS.heroMobile}
          priority
          sizes="100vw"
          aspectClass="h-full w-full rounded-none"
          labelFallback="Sunlit coastal terrace overlooking turquoise waters"
        />
      </div>

      {/* Measured contrast scrim for crisp WCAG AA legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-[#141716]/94 via-[#141716]/58 to-[#141716]/25"
      />

      <div className="mx-auto w-full max-w-[1280px] px-4 pb-10 pt-20 sm:px-6 sm:pb-12 lg:px-8 lg:pb-14">
        <div className="max-w-[46rem]">
          <p className="animate-line-rise text-[0.9375rem] font-medium text-[#F6F1E8]/88">
            Mumbai-based personal travel desk · No live prices or checkout
          </p>

          <h1
            id="hero-heading"
            className="animate-line-rise mt-2 font-serif font-normal text-[#FFFFFF]"
          >
            Luxury journeys, planned around you.
          </h1>

          <p
            style={{ animationDelay: '70ms' }}
            className="animate-line-rise mt-4 max-w-[58ch] text-base leading-relaxed text-[#F6F1E8]/94 sm:text-lg"
          >
            Private hotel sourcing and trip planning across Singapore, Japan,
            Goa, Thailand, Bali, and beyond for Indian travellers — quoted
            personally on WhatsApp.
          </p>

          <p
            style={{ animationDelay: '110ms' }}
            className="animate-line-rise mt-4 max-w-[60ch] border-l-2 border-[#A8B2A0] pl-4 text-[0.9375rem] leading-relaxed text-[#F6F1E8]/92"
          >
            {LIKE_FOR_LIKE_DIFFERENTIATOR}
          </p>

          <div
            style={{ animationDelay: '150ms' }}
            className="animate-line-rise mt-7 flex flex-wrap items-center gap-3.5"
          >
            <button
              type="button"
              onClick={() => onSelectMode('hotel')}
              className="group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[var(--forest)] px-6 py-3 text-base font-medium whitespace-nowrap text-[#FFFFFF] transition-colors duration-150 hover:bg-[var(--forest-hover)] active:scale-[0.98]"
            >
              <span>I Have a Hotel</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => onSelectMode('trip')}
              className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#F6F1E8]/70 bg-[#141716]/40 px-6 py-3 text-base font-medium whitespace-nowrap text-[#F6F1E8] backdrop-blur-xs transition-colors duration-150 hover:bg-[#F6F1E8] hover:text-[#1A1A1A]"
            >
              Help Me Choose
            </button>
          </div>

          <p
            style={{ animationDelay: '190ms' }}
            className="animate-line-rise mt-5 text-[0.875rem] text-[#F6F1E8]/80"
          >
            {PROCESS_CHAIN_LINE}
          </p>
        </div>
      </div>
    </section>
  );
};
