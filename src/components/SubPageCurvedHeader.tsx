import React, { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, LogIn } from 'lucide-react';
import { motion } from 'motion/react';
import { BrandLogo } from './BrandLogo';
import { FarzamGlass3DLogo } from './FarzamGlass3DLogo';
import { SoftwareGlass3DHero } from './SoftwareGlass3DHero';
import { HardwareGlass3DHero } from './HardwareGlass3DHero';
import { SITE_NAV_ITEMS, SitePageId } from './CurvedHeroSection';
import { generateHeroNotchPath, HeroNotchParams } from '../utils/curveGeometry';

interface SubPageCurvedHeaderProps {
  activePage: SitePageId;
  onNavigatePage: (
    page: SitePageId,
    options?: { service?: string; model?: string; softwareTab?: string; productId?: string }
  ) => void;
  onOpenLoginModal: () => void;
  heroCurveConfig: Omit<HeroNotchParams, 'width' | 'height'>;
  showCadOverlay?: boolean;
  tag: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  primaryCtaLabel?: string;
  onPrimaryCta?: () => void;
  secondaryCtaLabel?: string;
  onSecondaryCta?: () => void;
  bottomSlot?: React.ReactNode;
  customVisual?: React.ReactNode;
  parentBreadcrumb?: {
    label: string;
    onClick: () => void;
  };
}

export const SubPageCurvedHeader: React.FC<SubPageCurvedHeaderProps> = ({
  activePage,
  onNavigatePage,
  onOpenLoginModal,
  heroCurveConfig,
  showCadOverlay = false,
  tag,
  title,
  description,
  primaryCtaLabel,
  onPrimaryCta,
  secondaryCtaLabel,
  onSecondaryCta,
  bottomSlot,
  customVisual,
  parentBreadcrumb,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>(() => {
    if (typeof window !== 'undefined') {
      const vw = window.innerWidth;
      const pad = vw >= 640 ? 48 : 32;
      return {
        width: Math.max(300, Math.min(1380, vw) - pad),
        height: vw >= 920 ? 420 : 370,
      };
    }
    return { width: 1340, height: 420 };
  });

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const w = Math.round(rect.width);
        const h = Math.round(rect.height);
        setDimensions((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
      }
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    window.addEventListener('resize', updateSize);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, [bottomSlot]);

  const isDesktop = dimensions.width >= 920;
  const effectiveNotchWidth = isDesktop ? heroCurveConfig.notchWidth : 138;
  const effectiveNotchHeight = isDesktop ? heroCurveConfig.notchHeight : 60;
  const effectiveNotchRadius = isDesktop
    ? heroCurveConfig.notchRadius
    : Math.min(22, heroCurveConfig.notchRadius);

  const heroPath = generateHeroNotchPath({
    width: dimensions.width,
    height: dimensions.height,
    outerRadius: heroCurveConfig.outerRadius,
    notchWidth: effectiveNotchWidth,
    notchHeight: effectiveNotchHeight,
    notchRadius: effectiveNotchRadius,
  });

  return (
    <section
      id="ch-page-hero"
      className="w-full max-w-[1380px] mx-auto px-4 sm:px-6 pt-3 sm:pt-5"
      dir="rtl"
    >
      <div
        ref={containerRef}
        className="relative w-full min-h-[370px] flex flex-col justify-between pb-7"
      >
        {/* 1. TOP-RIGHT OFFICIAL BRAND LOGO (Centered inside notch) */}
        <div
          className="absolute top-0 right-0 z-30 flex items-center justify-center px-2"
          style={{
            width: `${effectiveNotchWidth}px`,
            height: `${effectiveNotchHeight}px`,
          }}
        >
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              onNavigatePage('home');
            }}
            aria-label="آتی‌فرزام — خانه"
            className="group inline-flex items-center justify-center p-1 bg-transparent border-0 transition-transform duration-200 hover:scale-95 cursor-pointer"
          >
            <BrandLogo variant="dark" size={isDesktop ? 'sm' : 'xs'} />
          </a>
        </div>

        {/* Mobile Action Buttons: "نسخه دمو" + "ورود" Shifted Leftward (< 920px) */}
        <div
          className={`absolute top-0 left-4 sm:left-8 z-30 ${isDesktop ? 'hidden' : 'flex'} items-center gap-1.5 sm:gap-2`}
          style={{
            height: `${effectiveNotchHeight}px`,
          }}
        >
          <button
            type="button"
            onClick={() => onNavigatePage('contact')}
            className="ds-protruding-pill inline-flex items-center gap-1 px-3 sm:px-3.5 py-1.5 rounded-full bg-gradient-to-l from-[#FF7B3D] to-[#F26422] hover:from-[#F26422] hover:to-[#D95114] text-white font-extrabold text-[10.5px] sm:text-xs shadow-[0_3px_12px_rgba(242,100,34,0.35)] transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>نسخه دمو</span>
          </button>

          <a
            href="https://myfarzam.ir"
            target="_blank"
            rel="noopener noreferrer"
            className="ds-dark-recessed-well inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full bg-black/30 hover:bg-white/12 text-slate-200 font-bold text-[10.5px] sm:text-xs border border-white/15 backdrop-blur-sm transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogIn className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span>ورود</span>
          </a>
        </div>

        {/* 2. CURVED SVG DARK STAGE */}
        <svg
          width={dimensions.width}
          height={dimensions.height}
          viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
          className="absolute inset-0 w-full h-full pointer-events-none drop-shadow-[0_26px_48px_rgba(10,22,30,0.26)]"
        >
          <defs>
            <linearGradient id={`subHeroGrad-${activePage}`} x1="0%" y1="10%" x2="100%" y2="90%">
              <stop offset="0%" stopColor="#1E3F52" />
              <stop offset="45%" stopColor="#102333" />
              <stop offset="100%" stopColor="#08131C" />
            </linearGradient>
            <radialGradient id={`subHeroGlow-${activePage}`} cx="25%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#326482" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#102333" stopOpacity="0" />
            </radialGradient>
            <clipPath id={`subHeroClip-${activePage}`}>
              <path d={heroPath} />
            </clipPath>
          </defs>

          <g clipPath={`url(#subHeroClip-${activePage})`}>
            <rect
              width={dimensions.width}
              height={dimensions.height}
              fill={`url(#subHeroGrad-${activePage})`}
            />
            <rect
              width={dimensions.width}
              height={dimensions.height}
              fill={`url(#subHeroGlow-${activePage})`}
            />
            {/* Layer 1: Debossed Dark Shadow Map (pre-tinted, zero CSS filter) */}
            <image
              href="/assets/aistudio/world_map_shadow.svg"
              x={Math.round(dimensions.width * 0.04) + 3}
              y={-22}
              width={Math.round(dimensions.width * 0.84)}
              height={Math.round(dimensions.height * 1.15)}
              preserveAspectRatio="xMidYMid slice"
              opacity={0.1}
            />

            {/* Layer 2: Sharp Steel-Teal Official World Map (pre-tinted, zero CSS filter) */}
            <image
              href="/assets/aistudio/world_map_teal.svg"
              x={Math.round(dimensions.width * 0.04)}
              y={-25}
              width={Math.round(dimensions.width * 0.84)}
              height={Math.round(dimensions.height * 1.15)}
              preserveAspectRatio="xMidYMid slice"
              opacity={0.16}
            />
          </g>

          <path
            d={heroPath}
            fill="none"
            stroke={showCadOverlay ? '#F26422' : 'rgba(255, 255, 255, 0.14)'}
            strokeWidth={showCadOverlay ? '2.2' : '1.5'}
          />
        </svg>

        {/* 3. TOP NAVIGATION BAR */}
        <header
          className="relative z-20 flex flex-col gap-3 px-5 sm:px-8 pt-4 sm:pt-5"
          style={{
            paddingRight: isDesktop ? `${effectiveNotchWidth + 28}px` : '20px',
            paddingTop: isDesktop ? '20px' : `${effectiveNotchHeight + 12}px`,
          }}
          dir="rtl"
        >
          <div className={`${isDesktop ? 'flex' : 'hidden'} items-center justify-between gap-3`}>
            {/* Navigation Links inside a subtle sunken glass bar (Desktop) */}
            <nav
              aria-label="ناوبری اصلی"
              className="hidden md:flex items-center gap-5 lg:gap-6 text-xs lg:text-[13px] font-bold text-slate-300 px-4 py-1.5 rounded-full bg-black/20 backdrop-blur-md shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)] border border-white/10"
            >
              {SITE_NAV_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigatePage(item.id)}
                    className={`relative py-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive ? 'text-white' : 'text-slate-300 hover:text-[#FF7B3D]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="subHeroNavUnderline"
                        className="absolute -bottom-0.5 right-0 left-0 h-[2.5px] rounded-full bg-[#F26422] shadow-[0_0_10px_#F26422]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Left Header Action Buttons: Protruding Orange Pill + Recessed Dark Glass Pill */}
            <div className="flex items-center gap-2 sm:gap-2.5 mr-auto">
              <button
                type="button"
                onClick={() => onNavigatePage('contact')}
                className="ds-protruding-pill inline-flex items-center gap-1.5 rounded-full bg-gradient-to-l from-[#FF7B3D] to-[#F26422] hover:from-[#F26422] hover:to-[#D95114] text-white font-bold text-xs px-3.5 sm:px-4 py-2 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>درخواست دمو</span>
              </button>

              <a
                href="https://myfarzam.ir"
                target="_blank"
                rel="noopener noreferrer"
                className="ds-dark-recessed-well inline-flex items-center gap-1.5 rounded-full hover:bg-white/12 text-slate-200 font-bold text-xs px-3.5 sm:px-4 py-2 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>ورود به MyFarzam</span>
              </a>
            </div>
          </div>

          {/* Mobile 5-Page Navigation Strip (< 920px) */}
          <nav
            aria-label="ناوبری موبایل"
            className={`${isDesktop ? 'hidden' : 'flex'} items-center justify-between gap-1 overflow-hidden rounded-2xl bg-black/25 backdrop-blur-md p-1 border border-white/10`}
          >
            {SITE_NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigatePage(item.id)}
                  className={`flex-1 py-1 px-1 rounded-xl text-[11px] font-extrabold transition-all cursor-pointer whitespace-nowrap text-center ${
                    isActive
                      ? 'bg-[#F26422] text-white shadow-sm'
                      : 'text-slate-300 hover:text-[#FF7B3D]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </header>

        {/* 4. PAGE HERO CONTENT SPLIT + OFFICIAL ISOMETRIC FLEET ILLUSTRATION */}
        <div className="relative z-20 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 px-4 sm:px-10 pt-4 sm:pt-6">
          <div className={customVisual ? 'lg:col-span-6 min-w-0 text-right' : 'lg:col-span-7 text-right'}>
            {/* Breadcrumb Trail + Section Tag — Impeccable Typeset */}
            <nav
              aria-label="مسیر صفحه"
              className="flex flex-wrap items-center gap-2 sm:gap-2.5 text-xs sm:text-[13px] text-slate-300/80 mb-3 sm:mb-4 select-none"
            >
              <button
                type="button"
                onClick={() => onNavigatePage('home')}
                className="hover:text-white text-slate-300/80 hover:underline underline-offset-4 font-semibold transition-colors cursor-pointer"
              >
                خانه
              </button>
              <ChevronLeft
                className="w-3.5 h-3.5 text-slate-500/80 shrink-0"
                aria-hidden="true"
              />
              {parentBreadcrumb && (
                <>
                  <button
                    type="button"
                    onClick={parentBreadcrumb.onClick}
                    className="hover:text-white text-slate-300/80 hover:underline underline-offset-4 font-semibold transition-colors cursor-pointer"
                  >
                    {parentBreadcrumb.label}
                  </button>
                  <ChevronLeft
                    className="w-3.5 h-3.5 text-slate-500/80 shrink-0"
                    aria-hidden="true"
                  />
                </>
              )}
              <span className="ds-dark-recessed-well inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs sm:text-[12.5px] font-extrabold text-[#FF7B3D] border border-white/10 shadow-[inset_0_1px_3px_rgba(0,0,0,0.4)]">
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[#F26422] animate-pulse"
                  aria-hidden="true"
                />
                <span>{tag}</span>
              </span>
            </nav>

            <h1
              className="ds-text-sculpted-dark text-[19px] sm:text-2xl md:text-3xl lg:text-[29px] xl:text-[33px] font-black leading-[1.32] sm:leading-[1.28] lg:leading-[1.25] tracking-tight mb-3 sm:mb-4 break-words"
              style={{ textWrap: 'balance' }}
            >
              {title}
            </h1>

            {description && (
              <p
                className="text-slate-200/95 text-xs sm:text-[15px] font-medium leading-relaxed sm:leading-8 max-w-[680px]"
                style={{ textWrap: 'pretty' }}
              >
                {description}
              </p>
            )}

            {(primaryCtaLabel || secondaryCtaLabel) && (
              <div className="flex flex-wrap items-center gap-3 mt-5 sm:mt-6">
                {primaryCtaLabel && onPrimaryCta && (
                  <button
                    type="button"
                    onClick={onPrimaryCta}
                    className="ds-protruding-pill ds-text-button-relief inline-flex items-center gap-2.5 rounded-full bg-gradient-to-l from-[#FF7B3D] to-[#F26422] text-white font-extrabold text-xs sm:text-sm px-6 py-2.5 transition-all hover:-translate-y-0.5 cursor-pointer shadow-md"
                  >
                    <span>{primaryCtaLabel}</span>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
                {secondaryCtaLabel && onSecondaryCta && (
                  <button
                    type="button"
                    onClick={onSecondaryCta}
                    className="ds-dark-recessed-well inline-flex items-center gap-2 rounded-full hover:bg-white/15 text-white font-extrabold text-xs sm:text-sm px-5 py-2.5 border border-white/15 transition-all hover:-translate-y-0.5 cursor-pointer shadow-sm group"
                  >
                    <span>{secondaryCtaLabel}</span>
                    <ArrowLeft className="w-3.5 h-3.5 text-[#38BDF8] transition-transform duration-200 group-hover:-translate-x-1" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Left Visual: Pure Isometric SVG / Hardware Wireframe / Animated Software 3D Visual / Real 3D Rotating Company Logo / 3D Glass Contact */}
          {customVisual ? (
            <div className="lg:col-span-6 min-w-0">{customVisual}</div>
          ) : (
            <div className="lg:col-span-5 relative flex items-center justify-center">
              <motion.div
                className={`relative w-full ${
                  activePage === 'hardware'
                    ? 'max-w-[290px] sm:max-w-[360px] lg:max-w-[420px] xl:max-w-[450px] h-[250px] sm:h-[300px] lg:h-[340px] xl:h-[370px] my-1 sm:my-2'
                    : activePage === 'software'
                    ? 'max-w-[360px] sm:max-w-[460px] lg:max-w-[560px] xl:max-w-[620px] h-[290px] sm:h-[360px] lg:h-[420px] xl:h-[460px] my-0 sm:my-1'
                    : activePage === 'company'
                    ? 'max-w-[160px] sm:max-w-[210px] lg:max-w-[250px] h-[170px] sm:h-[220px] lg:h-[265px] my-1 sm:my-2'
                    : activePage === 'contact'
                    ? 'max-w-[270px] sm:max-w-[340px] lg:max-w-[440px] h-[200px] sm:h-[250px] lg:h-[310px] my-1 sm:my-2'
                    : 'max-w-[260px] sm:max-w-[380px] h-[170px] sm:h-[250px]'
                } flex items-center justify-center mx-auto select-none cursor-pointer`}
                whileHover={
                  activePage === 'contact'
                    ? {
                        scale: 1.035,
                        y: -4,
                        transition: { duration: 0.25 },
                      }
                    : undefined
                }
                whileTap={
                  activePage === 'contact'
                    ? {
                        scale: 0.98,
                        transition: { duration: 0.1 },
                      }
                    : undefined
                }
              >
                {(activePage === 'hardware' || activePage === 'software' || activePage === 'company' || activePage === 'contact') && (
                  <div
                    className={`absolute inset-0 -z-10 rounded-full pointer-events-none scale-125 ${
                      activePage === 'company'
                        ? 'bg-[radial-gradient(circle,rgba(6,182,212,0.22)_0%,transparent_68%)]'
                        : activePage === 'contact'
                        ? 'bg-[radial-gradient(circle,rgba(30,63,82,0.34)_0%,transparent_68%)]'
                        : 'bg-[radial-gradient(circle,rgba(30,63,82,0.38)_0%,transparent_68%)]'
                    }`}
                    aria-hidden="true"
                  />
                )}
                {activePage === 'company' ? (
                  <FarzamGlass3DLogo className="w-full h-full" />
                ) : activePage === 'software' ? (
                  <SoftwareGlass3DHero className="w-full h-full" />
                ) : activePage === 'hardware' ? (
                  <HardwareGlass3DHero className="w-full h-full" />
                ) : (
                  <img
                    src={
                      activePage === 'contact'
                        ? '/assets/aistudio/contact_glass_3d.webp'
                        : '/assets/aistudio/isometric.svg'
                    }
                    alt={
                      activePage === 'contact'
                        ? 'نماد شیشه‌ای سه‌بعدی ارتباط و پشتیبانی فنی آتی‌فرزام'
                        : 'تصویر ایزومتریک ساختمان‌ها و ناوگان آتی‌فرزام'
                    }
                    className={`w-full h-full object-contain filter ${
                      activePage === 'contact'
                        ? 'drop-shadow-[0_24px_48px_rgba(4,10,16,0.85)] drop-shadow-[0_0_24px_rgba(16,35,51,0.8)] drop-shadow-[0_0_16px_rgba(56,189,248,0.18)] transition-transform duration-300'
                        : 'drop-shadow-[0_16px_32px_rgba(0,0,0,0.35)]'
                    }`}
                  />
                )}
              </motion.div>
            </div>
          )}
        </div>

        {/* Optional Bottom Slot (e.g., 4 Hardware Pillars on Hardware Page) */}
        {bottomSlot && <div className="relative z-20 px-6 sm:px-10 pt-6">{bottomSlot}</div>}
      </div>
    </section>
  );
};
