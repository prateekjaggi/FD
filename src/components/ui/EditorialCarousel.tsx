import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface EditorialCarouselProps {
  ariaLabel: string;
  children: React.ReactNode;
  resetKey?: string;
  itemClassName?: string;
  testId?: string;
}

export const EditorialCarousel: React.FC<EditorialCarouselProps> = ({
  ariaLabel,
  children,
  resetKey = '',
  testId,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [progress, setProgress] = useState(0);

  const updateControls = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const current = el.scrollLeft;
    setCanPrev(current > 6);
    setCanNext(current < maxScroll - 6);
    setProgress(maxScroll > 0 ? Math.min(1, Math.max(0, current / maxScroll)) : 1);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (el) {
      el.scrollTo({ left: 0, behavior: 'auto' });
    }
    const raf = requestAnimationFrame(updateControls);
    return () => cancelAnimationFrame(raf);
  }, [resetKey, updateControls]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    updateControls();
    const onScroll = () => updateControls();
    const onResize = () => updateControls();
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [updateControls]);

  const scrollByDirection = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(260, Math.round(el.clientWidth * 0.8));
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <div className="relative">
      <div
        ref={trackRef}
        role="region"
        aria-roledescription="carousel"
        aria-label={ariaLabel}
        data-testid={testId}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            scrollByDirection(1);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            scrollByDirection(-1);
          }
        }}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 pt-1 scroll-smooth focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--forest)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>

      {/* Minimal hairline progress + tactile Prev/Next arrows */}
      <div className="mt-5 flex items-center justify-between gap-4">
        <div
          aria-hidden="true"
          className="h-[1px] flex-1 overflow-hidden bg-[var(--hairline)]"
        >
          <div
            className="h-full bg-[var(--forest)] transition-all duration-200 ease-out"
            style={{
              width: `${Math.max(16, Math.round(progress * 100))}%`,
            }}
          />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => scrollByDirection(-1)}
            disabled={!canPrev}
            aria-label={`Previous in ${ariaLabel}`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:border-[var(--forest)] hover:text-[var(--forest)] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollByDirection(1)}
            disabled={!canNext}
            aria-label={`Next in ${ariaLabel}`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:border-[var(--forest)] hover:text-[var(--forest)] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
