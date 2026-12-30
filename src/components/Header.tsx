import React, { useEffect, useState } from 'react';
import { Instagram, Menu, MessageCircle, X } from 'lucide-react';
import { useRuntimeConfig } from '../config/runtimeConfig';
import { trackEvent } from '../utils/analytics';
import { buildDirectWhatsappUrl } from '../utils/formatters';
import { Logo } from './ui/Logo';

interface HeaderProps {
  onNavigateSection: (sectionId: string) => void;
  onMobileMenuToggle?: (open: boolean) => void;
}

const NAV_ITEMS = [
  { id: 'destinations', label: 'Destinations' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'stays', label: 'Editorial Stays' },
] as const;

export const Header: React.FC<HeaderProps> = ({
  onNavigateSection,
  onMobileMenuToggle,
}) => {
  const runtimeCfg = useRuntimeConfig();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const directWa = buildDirectWhatsappUrl(
    runtimeCfg.whatsappDigits,
    'Hello Finer Detours, I would like a quote.'
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    onMobileMenuToggle?.(menuOpen);
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen, onMobileMenuToggle]);

  const handleNavClick = (sectionId: string) => {
    setMenuOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
          scrolled
            ? 'border-[var(--hairline)] bg-[var(--canvas)]'
            : 'border-[var(--hairline)]/65 bg-[var(--canvas)]/94 backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-6 px-4 sm:h-[72px] sm:px-6 lg:px-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('top');
            }}
            aria-label="Finer Detours home"
            className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-sm focus-visible:outline-2"
          >
            <Logo tone="light" markSize={24} size="md" />
          </a>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-8 lg:flex"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className="min-h-[44px] shrink-0 whitespace-nowrap text-[0.9375rem] font-medium text-[#202b2a] underline-offset-8 transition-colors hover:text-[var(--forest)] hover:underline"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-3">
            <a
              href={runtimeCfg.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Follow Finer Detours on Instagram ${runtimeCfg.instagramHandle}`}
              className="hidden min-h-[44px] items-center gap-1.5 text-[0.9375rem] font-medium text-[var(--ink-2)] hover:text-[var(--forest)] md:inline-flex"
            >
              <Instagram className="h-4 w-4" aria-hidden="true" />
              <span>{runtimeCfg.instagramHandle}</span>
            </a>

            <button
              type="button"
              onClick={() => handleNavClick('contact')}
              className="hidden min-h-[44px] shrink-0 items-center justify-center rounded-full bg-[var(--forest)] px-5 py-2 text-[0.9375rem] font-medium whitespace-nowrap text-[#FFFFFF] transition-colors hover:bg-[var(--forest-hover)] sm:inline-flex"
            >
              Check my dates
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--hairline)] text-[#202b2a] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-50 flex flex-col bg-[var(--canvas)] p-6 lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-4">
            <Logo tone="light" markSize={24} size="md" />
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--hairline)] text-[#202b2a]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <nav
            aria-label="Mobile menu"
            className="mt-6 flex flex-1 flex-col gap-2"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className="flex min-h-[52px] items-center border-b border-[var(--hairline)] text-left font-serif text-2xl text-[var(--ink)]"
              >
                {item.label}
              </button>
            ))}
            <a
              href={runtimeCfg.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex min-h-[52px] items-center gap-2 text-lg text-[var(--ink-2)]"
            >
              <Instagram className="h-5 w-5" aria-hidden="true" />
              <span>{runtimeCfg.instagramHandle}</span>
            </a>
          </nav>

          <div className="space-y-3 border-t border-[var(--hairline)] pt-5">
            <button
              type="button"
              onClick={() => handleNavClick('contact')}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[var(--forest)] px-6 py-3 text-base font-medium text-[#FFFFFF]"
            >
              Check my dates
            </button>
            {directWa && (
              <a
                href={directWa}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', 'mobile_drawer')}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[var(--forest)] px-6 py-3 text-base font-medium text-[var(--forest)]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Chat on WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      )}
    </>
  );
};
