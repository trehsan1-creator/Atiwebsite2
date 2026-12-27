/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, useEffect, useLayoutEffect, useState, useTransition } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, LogIn } from 'lucide-react';
import {
  CurvedHeroSection,
  SitePageId,
  SITE_NAV_ITEMS,
} from './components/CurvedHeroSection';
import { ControlSectionMockups } from './components/ControlSectionMockups';
import { HomePageContent } from './components/HomePageContent';
import { ClientsShowcaseSection } from './components/ClientsShowcaseSection';
import type { SoftwareTabId } from './components/SoftwarePage';
import { StatsAndSteppedFooter } from './components/StatsAndSteppedFooter';
import type { ModalMode } from './components/InteractiveActionModal';
import { BrandLogo } from './components/BrandLogo';
import { useSiteContent, getTextStyleCss, useIsMobile } from './lib/content';
import { BrandLoader } from './components/BrandLoader';
import { HARDWARE_PRODUCTS } from './lib/products';
import {
  HeroNotchParams,
  SteppedFooterParams,
  SITE_PAGE_META,
  resolveSitePageFromLocation,
  resolveHardwareProductFromLocation,
} from './utils/curveGeometry';

const loadHardwarePage = () => import('./components/HardwarePage');
const loadProductDetailPage = () => import('./components/ProductDetailPage');
const loadSoftwarePage = () => import('./components/SoftwarePage');
const loadCompanyPage = () => import('./components/CompanyPage');
const loadContactPage = () => import('./components/ContactPage');
const loadInteractiveActionModal = () => import('./components/InteractiveActionModal');

const HardwarePage = React.lazy(() =>
  loadHardwarePage().then((m) => ({ default: m.HardwarePage }))
);
const ProductDetailPage = React.lazy(() =>
  loadProductDetailPage().then((m) => ({ default: m.ProductDetailPage }))
);
const SoftwarePage = React.lazy(() =>
  loadSoftwarePage().then((m) => ({ default: m.SoftwarePage }))
);
const CompanyPage = React.lazy(() =>
  loadCompanyPage().then((m) => ({ default: m.CompanyPage }))
);
const ContactPage = React.lazy(() =>
  loadContactPage().then((m) => ({ default: m.ContactPage }))
);
const InteractiveActionModal = React.lazy(() =>
  loadInteractiveActionModal().then((m) => ({ default: m.InteractiveActionModal }))
);

const prefetchPageChunk = (page: SitePageId) => {
  if (page === 'hardware') {
    void loadHardwarePage();
    void loadProductDetailPage();
  } else if (page === 'software') {
    void loadSoftwarePage();
  } else if (page === 'company') {
    void loadCompanyPage();
  } else if (page === 'contact') {
    void loadContactPage();
  }
};
const DevAnnotator = import.meta.env.DEV
  ? React.lazy(() =>
      import('./components/DevAnnotator').then((m) => ({ default: m.DevAnnotator }))
    )
  : null;

const PRODUCTION_HERO_CURVE: Omit<HeroNotchParams, 'width' | 'height'> = {
  outerRadius: 38,
  notchWidth: 230,
  notchHeight: 84,
  notchRadius: 42,
};

const PRODUCTION_FOOTER_CURVE: Omit<SteppedFooterParams, 'width' | 'height'> = {
  outerRadius: 30,
  leftTabWidth: 355,
  stepDropHeight: 22,
  sCurveWidth: 68,
  tension: 0.52,
};

export default function App() {
  const siteContent = useSiteContent();
  const isMobile = useIsMobile();
  const cmsNav = Array.isArray(siteContent?.global?.nav) ? siteContent.global.nav : [];
  const stickyNavItems = SITE_NAV_ITEMS.map((base) => {
    const match = cmsNav.find((n: any) => n?.id === base.id) as any;
    return {
      ...base,
      label: match?.label?.trim() || base.label,
      labelStyle: match?.labelStyle,
    };
  });

  const [activePage, setActivePage] = useState<SitePageId>(() => {
    if (typeof window !== 'undefined') {
      return resolveSitePageFromLocation(
        window.location.pathname,
        window.location.search,
        window.location.hash
      );
    }
    return 'home';
  });

  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [isPagePending, startPageTransition] = useTransition();
  const [scrollRequest, setScrollRequest] = useState<{ anchor?: string; smooth: boolean } | null>(null);

  // Prefill parameters when navigating to ContactPage or SoftwarePage
  const [contactModelPrefill, setContactModelPrefill] = useState<string | null>(null);
  const [contactServicePrefill, setContactServicePrefill] = useState<string | null>(null);
  const [softwareTabPrefill, setSoftwareTabPrefill] = useState<SoftwareTabId>('mon');

  const [selectedHardwareProductId, setSelectedHardwareProductId] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return resolveHardwareProductFromLocation(
        window.location.pathname,
        window.location.search,
        window.location.hash
      );
    }
    return null;
  });

  // Route-specific SEO title & description
  useEffect(() => {
    const brand = siteContent?.global?.brandName?.trim() || 'آتی‌فرزام';
    const homeTitle = siteContent?.global?.seo?.title?.trim() || `${brand} | سامانه مدیریت هوشمند ناوگان و ردیابی GPS`;
    const homeDesc =
      siteContent?.global?.seo?.description?.trim() ||
      'سامانه مدیریت هوشمند ناوگان، سخت‌افزارهای ردیابی و سامانه تله‌متری آتی فرزام ایرانیان (Ati Farzam Iranian)';

    let nextTitle = homeTitle;
    let nextDesc = homeDesc;
    if (activePage === 'hardware' && selectedHardwareProductId && selectedHardwareProductId in HARDWARE_PRODUCTS) {
      const prod = HARDWARE_PRODUCTS[selectedHardwareProductId as keyof typeof HARDWARE_PRODUCTS];
      nextTitle = `${prod.name} | ${brand}`;
      nextDesc = `${prod.name} (${prod.seriesCode}) — ${brand}`;
    } else if (activePage !== 'home') {
      nextTitle = `${SITE_PAGE_META[activePage].shortTitle} | ${brand}`;
    }

    document.title = nextTitle;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', nextDesc);
  }, [activePage, selectedHardwareProductId, siteContent?.global?.brandName, siteContent?.global?.seo?.title, siteContent?.global?.seo?.description]);

  // Sync browser back/forward navigation & scroll listener
  useEffect(() => {
    const handlePopState = () => {
      const resolved = resolveSitePageFromLocation(
        window.location.pathname,
        window.location.search,
        window.location.hash
      );
      const productId = resolveHardwareProductFromLocation(
        window.location.pathname,
        window.location.search,
        window.location.hash
      );
      startPageTransition(() => {
        setActivePage(resolved);
        setSelectedHardwareProductId(productId);
        setScrollRequest(null);
      });
    };

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 440);
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [startPageTransition]);

  // Preload lazy route chunks during browser idle time so page switching is instant
  useEffect(() => {
    const warm = () => {
      void loadHardwarePage();
      void loadProductDetailPage();
      void loadSoftwarePage();
      void loadCompanyPage();
      void loadContactPage();
    };
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(warm, { timeout: 1200 });
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = win.setTimeout(warm, 500);
    return () => win.clearTimeout(timer);
  }, []);

  useLayoutEffect(() => {
    if (!scrollRequest) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior = scrollRequest.smooth && !reduceMotion ? 'smooth' : 'instant';
    const target = scrollRequest.anchor ? document.getElementById(scrollRequest.anchor) : null;

    if (target) {
      target.scrollIntoView({ behavior });
    } else {
      window.scrollTo({ top: 0, behavior });
    }
    setIsScrolled(window.scrollY > 440);
  }, [scrollRequest]);

  const handleNavigatePage = (
    page: SitePageId,
    opts?: { model?: string; service?: string; softwareTab?: string; anchor?: string; productId?: string }
  ) => {
    const nextProductId = page === 'hardware' && opts?.productId ? opts.productId : null;
    startPageTransition(() => {
      if (opts?.model !== undefined) {
        setContactModelPrefill(opts.model);
      }
      if (opts?.service !== undefined) {
        setContactServicePrefill(opts.service);
      }
      if (opts?.softwareTab === 'mon' || opts?.softwareTab === 'rep') {
        setSoftwareTabPrefill(opts.softwareTab);
      }
      setSelectedHardwareProductId(nextProductId);
      setActivePage(page);
      setScrollRequest({
        anchor: opts?.anchor,
        smooth: page === activePage && nextProductId === selectedHardwareProductId,
      });
    });

    if (typeof window !== 'undefined') {
      const targetPath =
        page === 'hardware' && nextProductId
          ? `/hardware/${encodeURIComponent(nextProductId)}`
          : SITE_PAGE_META[page]?.path || '/';
      try {
        window.history.pushState({ page, productId: nextProductId }, '', targetPath);
      } catch (_e) {
        // Fallback if pushState is restricted in sandboxed iframe
      }
    }
  };


  return (
    <div className="relative min-h-screen bg-[#EFF2F6] text-[#102333] flex flex-col justify-between overflow-x-hidden">
      {/* Global Architectural World Map SVG Backdrop (pre-tinted, zero runtime CSS filter) */}
      <div
        className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none transform-gpu will-change-transform"
        aria-hidden="true"
      >
        <img
          src="/assets/aistudio/world_map_bg.svg"
          alt=""
          decoding="async"
          referrerPolicy="no-referrer"
          className="w-[135%] max-w-none h-auto object-cover -translate-x-[12%] translate-y-[6%] opacity-[0.82]"
        />
        <div
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(circle at 50% 45%, rgba(239,242,246,0.10) 0%, rgba(239,242,246,0.48) 65%, rgba(239,242,246,0.82) 100%)',
          }}
        />
      </div>

      {/* Compact Sticky Navigation Bar on Scroll */}
      {isScrolled && (
        <div
          className="fixed top-3 inset-x-0 z-40 px-2 sm:px-4 pointer-events-none transition-all duration-200"
          dir="rtl"
        >
          <div className="max-w-[1080px] mx-auto pointer-events-auto rounded-full ds-navbar-glass text-white px-2 sm:px-6 py-1.5 sm:py-2.5 flex items-center justify-between gap-1.5 sm:gap-4 transition-all">
            <button
              type="button"
              onClick={() => handleNavigatePage('home')}
              aria-label="آتی‌فرزام — صفحه اصلی"
              className="shrink-0 cursor-pointer flex items-center pl-1 sm:pl-0"
            >
              <BrandLogo
                variant="light"
                size="xxs"
                hideEmblemOnMobile
                className="transition-transform duration-200 hover:scale-105"
              />
            </button>

            <nav
              aria-label="ناوبری شناور سایت"
              className="flex items-center justify-between sm:justify-start gap-0.5 sm:gap-2 flex-1 sm:flex-initial overflow-hidden"
            >
              {stickyNavItems.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onPointerEnter={() => prefetchPageChunk(item.id)}
                    onFocus={() => prefetchPageChunk(item.id)}
                    onClick={() => handleNavigatePage(item.id)}
                    className={`relative px-1.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[10.5px] sm:text-xs font-bold sm:font-extrabold text-center transition-colors cursor-pointer whitespace-nowrap flex-1 sm:flex-initial ${
                      isActive ? 'text-white' : 'text-slate-200 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="sticky-nav-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.8 }}
                        className="absolute inset-0 rounded-full bg-[#F26422] shadow-[0_2px_8px_rgba(242,100,34,0.4)] -z-10"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10" style={getTextStyleCss(item.labelStyle, isMobile)}>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleNavigatePage('contact')}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-l from-[#FF7B3D] to-[#F26422] text-white font-extrabold text-xs px-4 py-1.5 cursor-pointer whitespace-nowrap shadow-[0_2px_10px_rgba(242,100,34,0.35)] transition-[filter,transform] hover:brightness-110 hover:-translate-y-0.5"
              >
                <span>درخواست دمو</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
              <a
                href="https://myfarzam.ir"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ورود به پنل MyFarzam"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs px-3.5 py-1.5 border border-white/15 backdrop-blur-sm cursor-pointer whitespace-nowrap transition-[background-color,transform] hover:-translate-y-0.5"
              >
                <LogIn className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>ورود</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Main Website Content Area */}
      <main className="relative z-10 flex-1 overflow-x-hidden" aria-busy={isPagePending}>
        <Suspense fallback={<BrandLoader />}>
          <div
            key={activePage === 'hardware' ? `hardware/${selectedHardwareProductId ?? ''}` : activePage}
            data-site-page={activePage}
          >
            {/* PAGE 1: خانه (index.html) */}
            {activePage === 'home' && (
              <>
                {/* 1. Signature 3D Curved Hero Container with Top-Right Inverted Cutout Notch */}
                <CurvedHeroSection
                  heroCurveConfig={PRODUCTION_HERO_CURVE}
                  showCadOverlay={false}
                  activePage="home"
                  onNavigatePage={(page, opts) => handleNavigatePage(page, opts)}
                  onOpenModal={(mode) => setModalMode(mode)}
                />

                {/* 2. Signature 5-Item Feature Bar + 3-Column "همه چیز تحت کنترل شماست" with Laptop/Phone Mockups */}
                <div id="capabilities-section">
                  <ControlSectionMockups onOpenModal={(mode) => setModalMode(mode)} />
                </div>

                {/* 3. Exact Reference Home Page Sections (index.html: 01 Three Pillars, 02 MyFarzam 4-Step Showcase, 03 Roles & Target Industries, #contact CTA) */}
                <HomePageContent
                  showCadOverlay={false}
                  onNavigatePage={(page, opts) => handleNavigatePage(page, opts)}
                />

                {/* 4. Clients & Partners Showcase (shared with Company page) */}
                <ClientsShowcaseSection />
              </>
            )}

            {/* PAGE 2: سخت‌افزار (hardware.html) یا صفحه اختصاصی هر محصول */}
            {activePage === 'hardware' &&
              (selectedHardwareProductId && selectedHardwareProductId in HARDWARE_PRODUCTS ? (
                <ProductDetailPage
                  productId={selectedHardwareProductId}
                  heroCurveConfig={PRODUCTION_HERO_CURVE}
                  showCadOverlay={false}
                  onBackToCatalog={() => handleNavigatePage('hardware')}
                  onNavigatePage={(page, opts) => handleNavigatePage(page, opts)}
                  onOpenLoginModal={() => setModalMode('login')}
                />
              ) : (
                <HardwarePage
                  heroCurveConfig={PRODUCTION_HERO_CURVE}
                  showCadOverlay={false}
                  onNavigatePage={(page, opts) => handleNavigatePage(page, opts)}
                  onOpenLoginModal={() => setModalMode('login')}
                />
              ))}

            {/* PAGE 3: نرم‌افزار (software.html) */}
            {activePage === 'software' && (
              <SoftwarePage
                heroCurveConfig={PRODUCTION_HERO_CURVE}
                showCadOverlay={false}
                initialTab={softwareTabPrefill}
                onNavigatePage={(page, opts) => handleNavigatePage(page, opts)}
                onOpenLoginModal={() => setModalMode('login')}
              />
            )}

            {/* PAGE 4: شرکت (company.html) */}
            {activePage === 'company' && (
              <CompanyPage
                heroCurveConfig={PRODUCTION_HERO_CURVE}
                showCadOverlay={false}
                onNavigatePage={(page, opts) => handleNavigatePage(page, opts)}
                onOpenLoginModal={() => setModalMode('login')}
              />
            )}

            {/* PAGE 5: تماس (contact.html) */}
            {activePage === 'contact' && (
              <ContactPage
                heroCurveConfig={PRODUCTION_HERO_CURVE}
                showCadOverlay={false}
                onNavigatePage={(page, opts) => handleNavigatePage(page, opts)}
                onOpenLoginModal={() => setModalMode('login')}
                initialModel={contactModelPrefill}
                initialService={contactServicePrefill}
              />
            )}
          </div>
        </Suspense>

        {/* Shared Stepped S-Curve Footer across all pages */}
        <div id="stats-section">
          <StatsAndSteppedFooter
            footerCurveConfig={PRODUCTION_FOOTER_CURVE}
            showCadOverlay={false}
            showStatsBanner={activePage === 'home'}
            onOpenContactModal={() => handleNavigatePage('contact')}
            onNavClick={(sectionId) => {
              if (
                sectionId === 'home' ||
                sectionId === 'hardware' ||
                sectionId === 'software' ||
                sectionId === 'company' ||
                sectionId === 'contact'
              ) {
                handleNavigatePage(sectionId);
              } else {
                handleNavigatePage('home');
              }
            }}
          />
        </div>
      </main>

      {/* Interactive Modal for Quick Demo/Video/Login */}
      {modalMode !== null && (
        <Suspense fallback={null}>
          <InteractiveActionModal
            mode={modalMode}
            onClose={() => setModalMode(null)}
            onNavigateToSoftware={() => handleNavigatePage('software', { softwareTab: 'mon' })}
            onNavigateToContact={() => handleNavigatePage('contact')}
          />
        </Suspense>
      )}

      {/* Invisible Element Prompt Annotator (Dev only — excluded from production bundle) */}
      {DevAnnotator && (
        <Suspense fallback={null}>
          <DevAnnotator />
        </Suspense>
      )}
    </div>
  );
}

