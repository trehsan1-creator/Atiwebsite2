/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { ArrowLeft, LogIn } from 'lucide-react';
import {
  CurvedHeroSection,
  SitePageId,
  SITE_NAV_ITEMS,
} from './components/CurvedHeroSection';
import { ControlSectionMockups } from './components/ControlSectionMockups';
import { HomePageContent } from './components/HomePageContent';
import { HardwarePage } from './components/HardwarePage';
import { ProductDetailPage, PRODUCT_DETAILS_DATABASE } from './components/ProductDetailPage';
import { SoftwarePage, SoftwareTabId } from './components/SoftwarePage';
import { CompanyPage } from './components/CompanyPage';
import { ContactPage } from './components/ContactPage';
import { StatsAndSteppedFooter } from './components/StatsAndSteppedFooter';
import { InteractiveActionModal, ModalMode } from './components/InteractiveActionModal';
import { BrandLogo } from './components/BrandLogo';
import { DevAnnotator } from './components/DevAnnotator';
import {
  HeroNotchParams,
  SteppedFooterParams,
  SITE_PAGE_META,
  resolveSitePageFromLocation,
  resolveHardwareProductFromLocation,
} from './utils/curveGeometry';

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

  // Sync browser back/forward navigation & scroll listener
  useEffect(() => {
    const handlePopState = () => {
      const resolved = resolveSitePageFromLocation(
        window.location.pathname,
        window.location.search,
        window.location.hash
      );
      setActivePage(resolved);
      setSelectedHardwareProductId(
        resolveHardwareProductFromLocation(
          window.location.pathname,
          window.location.search,
          window.location.hash
        )
      );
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
  }, []);

  const handleNavigatePage = (
    page: SitePageId,
    opts?: { model?: string; service?: string; softwareTab?: string; anchor?: string; productId?: string }
  ) => {
    if (opts?.model !== undefined) {
      setContactModelPrefill(opts.model);
    }
    if (opts?.service !== undefined) {
      setContactServicePrefill(opts.service);
    }
    if (opts?.softwareTab === 'mon' || opts?.softwareTab === 'rep') {
      setSoftwareTabPrefill(opts.softwareTab);
    }

    const nextProductId = page === 'hardware' && opts?.productId ? opts.productId : null;
    setSelectedHardwareProductId(nextProductId);
    setActivePage(page);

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

    setTimeout(() => {
      if (opts?.anchor) {
        const el = document.getElementById(opts.anchor);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 30);
  };


  return (
    <div className="relative min-h-screen bg-[#EFF2F6] text-[#102333] flex flex-col justify-between overflow-x-hidden">
      {/* Global Architectural World Map SVG Backdrop across the Light Canvas */}
      <div
        className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none"
        aria-hidden="true"
      >
        <img
          src="/assets/aistudio/Asset_2_9ec3f5fc.svg"
          alt=""
          referrerPolicy="no-referrer"
          className="w-[135%] max-w-none h-auto object-cover -translate-x-[12%] translate-y-[6%] opacity-[0.58]"
          style={{
            filter: 'sepia(0.32) hue-rotate(168deg) saturate(2.1) contrast(2.2) brightness(0.88)',
          }}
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
              {SITE_NAV_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigatePage(item.id)}
                    className={`px-1.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[10.5px] sm:text-xs font-bold sm:font-extrabold text-center transition-all cursor-pointer whitespace-nowrap flex-1 sm:flex-initial ${
                      isActive
                        ? 'bg-[#F26422] text-white shadow-[0_2px_8px_rgba(242,100,34,0.4)]'
                        : 'text-slate-200 hover:text-white hover:bg-white/12'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleNavigatePage('contact')}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-l from-[#FF7B3D] to-[#F26422] text-white font-extrabold text-xs px-4 py-1.5 cursor-pointer whitespace-nowrap shadow-[0_2px_10px_rgba(242,100,34,0.35)] transition-all hover:brightness-110 hover:-translate-y-0.5"
              >
                <span>درخواست دمو</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setModalMode('login')}
                aria-label="ورود به پنل MyFarzam"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs px-3.5 py-1.5 border border-white/15 backdrop-blur-sm cursor-pointer whitespace-nowrap transition-all hover:-translate-y-0.5"
              >
                <LogIn className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>ورود</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Website Content Area */}
      <main className="relative z-10 flex-1 overflow-x-hidden">
        <div>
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
            </>
          )}

          {/* PAGE 2: سخت‌افزار (hardware.html) یا صفحه اختصاصی هر محصول */}
          {activePage === 'hardware' &&
            (selectedHardwareProductId && PRODUCT_DETAILS_DATABASE[selectedHardwareProductId] ? (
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
        </div>
      </main>

      {/* Interactive Modal for Quick Demo/Video/Login */}
      <InteractiveActionModal
        mode={modalMode}
        onClose={() => setModalMode(null)}
        onNavigateToSoftware={() => handleNavigatePage('software', { softwareTab: 'mon' })}
        onNavigateToContact={() => handleNavigatePage('contact')}
      />

      {/* Invisible Element Prompt Annotator (Toggled via Alt+A or Ctrl+Shift+A) */}
      <DevAnnotator />
    </div>
  );
}

