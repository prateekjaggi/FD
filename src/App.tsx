import React, { useCallback, useEffect, useState } from 'react';
import type { QuoteMode } from '../shared/quoteMessage';
import { AdminDashboard } from './components/AdminDashboard';
import { EditorialStaysSection } from './components/EditorialStaysSection';
import { FeaturedDestinationsSection } from './components/FeaturedDestinationsSection';
import {
  FooterAndOverlays,
  type FooterModalType,
} from './components/FooterAndOverlays';
import { GuideDrawer } from './components/GuideDrawer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HowItWorksAndQuoteSample } from './components/HowItWorksAndQuoteSample';
import {
  PlanYourTripSection,
  type PlanFormPrefill,
} from './components/PlanYourTripSection';
import { DESTINATION_GUIDES } from './config/content';
import { RuntimeConfigProvider } from './config/runtimeConfig';
import type { DestinationGuide, EditorialStayItem } from './types';
import { trackEvent } from './utils/analytics';
import {
  ADMIN_META,
  ENQUIRY_META,
  getDestinationMeta,
  HOME_META,
  updateDocumentMeta,
} from './utils/seo';

interface ParsedLocationState {
  isAdmin: boolean;
  isPlan: boolean;
  guide: DestinationGuide | null;
}

function parseLocation(): ParsedLocationState {
  if (typeof window === 'undefined') {
    return { isAdmin: false, isPlan: false, guide: null };
  }

  const pathname = window.location.pathname;
  const hash = window.location.hash;

  const isAdmin =
    hash.startsWith('#/admin') ||
    pathname === '/admin' ||
    pathname.startsWith('/admin/');

  const pathMatch = pathname.match(/^\/destinations\/([a-z0-9-]+)\/?$/i);
  const hashMatch = hash.match(/^#\/destination\/([a-z0-9-]+)$/i);
  const slug = pathMatch?.[1] || hashMatch?.[1] || null;
  const guide = slug
    ? DESTINATION_GUIDES.find((g) => g.id === slug) || null
    : null;

  const isPlan = hash === '#contact' || hash === '#plan' || hash === '#/plan';
  return { isAdmin, isPlan, guide };
}

export function App() {
  const [routeState, setRouteState] =
    useState<ParsedLocationState>(parseLocation);
  const [activeMode, setActiveMode] = useState<QuoteMode>('hotel');
  const [planPrefill, setPlanPrefill] = useState<PlanFormPrefill | null>(null);
  const [footerModal, setFooterModal] = useState<FooterModalType>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [stayDrawerOpen, setStayDrawerOpen] = useState(false);
  const [contactInView, setContactInView] = useState(false);

  const syncFromLocation = useCallback(() => {
    setRouteState(parseLocation());
  }, []);

  useEffect(() => {
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, [syncFromLocation]);

  useEffect(() => {
    if (routeState.isAdmin) {
      updateDocumentMeta(ADMIN_META);
      return;
    }
    if (routeState.guide) {
      updateDocumentMeta(getDestinationMeta(routeState.guide));
      return;
    }
    if (routeState.isPlan) {
      updateDocumentMeta(ENQUIRY_META);
      return;
    }
    updateDocumentMeta(HOME_META);
  }, [routeState]);

  useEffect(() => {
    if (routeState.isAdmin) return;
    const sections = Array.from(document.querySelectorAll('.reveal-section'));

    if (typeof IntersectionObserver === 'undefined') {
      sections.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -20px 0px' }
    );
    sections.forEach((el) => observer.observe(el));

    const contactEl = document.getElementById('contact');
    let contactObserver: IntersectionObserver | null = null;
    if (contactEl) {
      contactObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          setContactInView(entry.isIntersecting);
        },
        { threshold: 0.05 }
      );
      contactObserver.observe(contactEl);
    }

    return () => {
      observer.disconnect();
      contactObserver?.disconnect();
    };
  }, [routeState.isAdmin]);

  const scrollToSection = useCallback((sectionId: string) => {
    if (window.location.pathname !== '/') {
      window.history.pushState(null, '', '/');
      setRouteState({ isAdmin: false, isPlan: false, guide: null });
    }

    window.setTimeout(() => {
      if (sectionId === 'top') {
        window.history.replaceState(null, '', '/');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      window.history.replaceState(null, '', `/#${sectionId}`);
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 10);
  }, []);

  const handleOpenGuide = useCallback((guide: DestinationGuide) => {
    trackEvent('guide_open', guide.id);
    const targetUrl = `/destinations/${guide.id}`;
    if (window.location.pathname !== targetUrl) {
      window.history.pushState({ guideId: guide.id }, '', targetUrl);
    }
    setRouteState((prev) => ({ ...prev, isAdmin: false, guide }));
  }, []);

  const handleCloseGuide = useCallback(() => {
    if (window.location.pathname.startsWith('/destinations/')) {
      window.history.pushState(null, '', '/');
    }
    setRouteState((prev) => ({ ...prev, guide: null }));
  }, []);

  const handleSelectMode = useCallback(
    (mode: QuoteMode) => {
      setActiveMode(mode);
      trackEvent('enquiry_start', `mode:${mode}`);
      scrollToSection('contact');
    },
    [scrollToSection]
  );

  const handleCheckDates = useCallback(
    (destinationName: string) => {
      trackEvent('enquiry_start', `card:${destinationName}`);
      setActiveMode('trip');
      setPlanPrefill({
        mode: 'trip',
        destination: destinationName,
        nonce: Date.now(),
      });
      setRouteState((prev) => ({ ...prev, guide: null, isPlan: true }));
      scrollToSection('contact');
    },
    [scrollToSection]
  );

  const handleRequestStayQuote = useCallback(
    (stay: EditorialStayItem) => {
      trackEvent('enquiry_start', `stay:${stay.id}`);
      setActiveMode('hotel');
      setPlanPrefill({
        mode: 'hotel',
        destination: stay.destinationName,
        hotelOrLink: stay.title,
        nonce: Date.now(),
      });
      setRouteState((prev) => ({ ...prev, guide: null, isPlan: true }));
      scrollToSection('contact');
    },
    [scrollToSection]
  );

  const exitAdminDesk = () => {
    window.history.pushState(null, '', '/');
    window.scrollTo({ top: 0 });
    setRouteState(parseLocation());
  };

  if (routeState.isAdmin) {
    return (
      <RuntimeConfigProvider>
        <AdminDashboard onExitAdmin={exitAdminDesk} />
      </RuntimeConfigProvider>
    );
  }

  const hideStickyBar =
    Boolean(routeState.guide) ||
    Boolean(footerModal) ||
    mobileMenuOpen ||
    stayDrawerOpen ||
    contactInView;

  return (
    <RuntimeConfigProvider>
      <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[var(--forest)] focus:px-4 focus:py-2 focus:text-base focus:text-white"
        >
          Skip to content
        </a>

        <div id="public-app-shell">
          <Header
            onNavigateSection={scrollToSection}
            onMobileMenuToggle={setMobileMenuOpen}
          />

          {/* Exact homepage order: Hero → Destinations → How It Works + sample quote → Editorial Stays → Quote form */}
          <main id="main-content">
            <HeroSection onSelectMode={handleSelectMode} />

            <FeaturedDestinationsSection
              onCheckDates={handleCheckDates}
              onOpenGuide={handleOpenGuide}
            />

            <HowItWorksAndQuoteSample onSelectMode={handleSelectMode} />

            <EditorialStaysSection
              onRequestStayQuote={handleRequestStayQuote}
              onDrawerToggle={setStayDrawerOpen}
            />

            <PlanYourTripSection
              activeMode={activeMode}
              onChangeMode={setActiveMode}
              prefill={planPrefill}
              onOpenPrivacy={() => setFooterModal('privacy')}
            />
          </main>

          <FooterAndOverlays
            onNavigateSection={scrollToSection}
            activeModal={footerModal}
            onChangeModal={setFooterModal}
            hideStickyBar={hideStickyBar}
          />
        </div>

        <GuideDrawer
          guide={routeState.guide}
          onClose={handleCloseGuide}
          onCheckDates={handleCheckDates}
        />
      </div>
    </RuntimeConfigProvider>
  );
}

export default App;
