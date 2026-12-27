import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, LogIn } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BrandLogo } from './BrandLogo';
import { IsometricHeroDashboard } from './IsometricHeroDashboard';
import { generateHeroNotchPath, HeroNotchParams } from '../utils/curveGeometry';
import { useSiteContent, useIsMobile, getTextStyleCss } from '../lib/content';

export type SitePageId = 'home' | 'hardware' | 'software' | 'company' | 'contact';

interface CurvedHeroSectionProps {
  heroCurveConfig: Omit<HeroNotchParams, 'width' | 'height'>;
  showCadOverlay?: boolean;
  activePage: SitePageId;
  onNavigatePage: (
    page: SitePageId,
    options?: { service?: string; model?: string; softwareTab?: string }
  ) => void;
  onOpenModal: (mode: 'demo' | 'consultation' | 'login') => void;
}

const HERO_SLIDES = [
  {
    id: 0,
    eyebrow: 'سخت‌افزار تله‌متری · سامانه نرم‌افزاری MyFarzam · توسعه اختصاصی',
    titleLine1: 'ردیابی هوشمند و مدیریت ناوگان',
    line2Prefix: 'با',
    highlight: 'آتی‌فرزام',
    titleLine2: '',
    image: '/assets/aistudio/hero_glass_isometric_dashboard.webp',
    imageAlt: 'داشبورد سه‌بعدی شیشه‌ای مدیریت هوشمند ناوگان و ردیابی GPS آتی‌فرزام',
    imageScale: 0.66,
    description:
      'زنجیرهٔ کامل تله‌متری ناوگان سازمانی و خودروهای شخصی؛ از تأمین ردیاب‌های صنعتی و داشبورد زنده تا ۹ گزارش تحلیلی با خروجی Excel و توسعهٔ نرم‌افزار اختصاصی متناسب با فرآیندهای سازمان شما.',
  },
  {
    id: 1,
    eyebrow: 'پلتفرم نرم‌افزاری و هوش تجاری MyFarzam',
    titleLine1: '۹ گزارش تحلیلی آماده',
    line2Prefix: 'با',
    highlight: 'داشبورد',
    titleLine2: 'مدیریتی',
    image: '/assets/aistudio/hero_slide_reports_3d.webp',
    imageAlt: 'نمای سه‌بعدی ۹ گزارش تحلیلی آماده و داشبورد مدیریتی MyFarzam',
    imageScale: 0.78,
    description:
      'گزارش‌های پیمایش، رویداد، روزانه، عملکرد چنددستگاهی، توقف، سفر، محدوده، نقشه حرارتی و دما با خروجی استاندارد Excel و اتصال دوطرفه API به ERP.',
  },
  {
    id: 2,
    eyebrow: 'کاتالوگ سخت‌افزار و سنسورهای صنعتی',
    titleLine1: 'تهیه و توزیع انواع',
    line2Prefix: '',
    highlight: 'سخت‌افزار',
    titleLine2: 'داخلی و خارجی',
    image: '/assets/aistudio/hero_slide_hardware_3d.webp',
    imageAlt: 'تجهیزات و سخت‌افزارهای تخصصی ردیابی ناوگان آتی‌فرزام',
    imageScale: 0.78,
    description:
      'تأمین مدل‌های متنوع ردیاب GPS برای ناوگان سبک، سنگین و زنجیره سرد با ورودی‌های سوئیچ (ACC)، سنسور دما، سنسور سوخت و تله‌متری ولتاژ نقطه.',
  },
  {
    id: 3,
    eyebrow: 'حفاظت هوشمند و هشدارهای بلادرنگ',
    titleLine1: 'امنیت هوشمند،',
    line2Prefix: 'در',
    highlight: 'لحظه',
    titleLine2: '',
    image: '/assets/aistudio/hero_slide_security_3d.webp',
    imageAlt: 'سامانه امنیت هوشمند و هشدارهای لحظه‌ای ناوگان',
    imageScale: 0.68,
    description:
      'تشخیص فوری سرقت، بازشدن غیرمجاز درب، قطع برق، افت ولتاژ باطری و عبور از محدوده مجاز جغرافیایی با اعلان آنی.',
  },
  {
    id: 4,
    eyebrow: 'پایداری سیگنال و موقعیت‌یابی پیوسته',
    titleLine1: 'ردیابی دقیق،',
    line2Prefix: '',
    highlight: 'اطمینان',
    titleLine2: 'پایدار',
    image: '/assets/aistudio/hero_slide_tracking_3d.webp',
    imageAlt: 'ردیابی دقیق و موقعیت‌یابی پیوسته ناوگان',
    imageScale: 0.68,
    description:
      'پایداری کامل ارتباط در جاده‌های کشور با دقت موقعیت‌یابی زیر ۲.۵ متر و ثبت بدون وقفهٔ داده‌ها در حافظه داخلی حتی در نقاط کور.',
  },
];

export const SITE_NAV_ITEMS: { id: SitePageId; label: string }[] = [
  { id: 'home', label: 'خانه' },
  { id: 'hardware', label: 'سخت‌افزار' },
  { id: 'software', label: 'نرم‌افزار' },
  { id: 'company', label: 'شرکت' },
  { id: 'contact', label: 'تماس' },
];

const SLIDE_DURATION_MS = 5000;
const WEDGE_PATH =
  'M 20 0 L 31 1 L 37 2 L 42 3 L 50 5 L 54 6 L 62 9 L 67 11 L 81 18 L 86 21 L 89 23 L 92 25 L 96 28 L 100 31 L 108 38 L 112 42 L 119 50 L 122 54 L 125 58 L 127 61 L 129 64 L 132 69 L 135 75 L 140 85 L 143 93 L 144 96 L 147 107 L 148 112 L 149 119 L 150 129 L 150 140 L 149 142 L 148 144 L 145 147 L 143 148 L 141 149 L 10 149 L 8 148 L 6 147 L 3 144 L 2 142 L 1 140 L 1 9 L 2 6 L 6 2 L 8 1 L 10 0 Z';

interface SlideArrowWedgeProps {
  direction: 'left' | 'right';
  fillActive?: boolean;
  fillKey?: number;
  durationMs?: number;
}

const SlideArrowWedge: React.FC<SlideArrowWedgeProps> = ({
  direction,
  fillActive = false,
  fillKey = 0,
  durationMs = SLIDE_DURATION_MS,
}) => {
  const isLeft = direction === 'left';
  const clipId = `hero-wedge-clip-${direction}`;
  const gradId = `hero-wedge-glow-${direction}`;
  const pathTransform = isLeft
    ? 'translate(100, 100) rotate(45) translate(-75, -75)'
    : 'translate(100, 100) scale(-1, 1) rotate(45) translate(-75, -75)';

  return (
    <svg
      width="16"
      height="16"
      viewBox="-8 -8 216 216"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] transition-transform duration-150 group-active:scale-90"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <path d={WEDGE_PATH} transform={pathTransform} />
        </clipPath>
        <linearGradient
          id={gradId}
          x1={isLeft ? '0%' : '100%'}
          y1="0%"
          x2={isLeft ? '100%' : '0%'}
          y2="0%"
        >
          <stop offset="0%" stopColor="#FF9E5E" stopOpacity="0" />
          <stop offset="16%" stopColor="#FFD2B0" stopOpacity="0.85" />
          <stop offset="30%" stopColor="#FF7B3D" stopOpacity="1" />
          <stop offset="62%" stopColor="#F26422" stopOpacity="1" />
          <stop offset="100%" stopColor="#D94F12" stopOpacity="1" />
        </linearGradient>
      </defs>

      {/* Crisp solid white base wedge */}
      <path d={WEDGE_PATH} transform={pathTransform} fill="#FFFFFF" />

      {/* Smooth horizontal luminous orange light-gradient sweeping toward the arrow tip */}
      {fillActive && (
        <g clipPath={`url(#${clipId})`}>
          <rect
            key={fillKey}
            x={isLeft ? -20 : -100}
            y="-20"
            width="320"
            height="240"
            fill={`url(#${gradId})`}
            className={isLeft ? 'hero-wedge-light-fill-left' : 'hero-wedge-light-fill-right'}
            style={{ animationDuration: `${durationMs}ms` }}
          />
        </g>
      )}
    </svg>
  );
};

export const CurvedHeroSection: React.FC<CurvedHeroSectionProps> = ({
  heroCurveConfig,
  showCadOverlay = false,
  activePage,
  onNavigatePage,
  onOpenModal,
}) => {
  const siteContent = useSiteContent();
  const isMobile = useIsMobile();
  const navbarCfg = (siteContent?.global as any)?.navbar;
  const navScale = isMobile
    ? (typeof navbarCfg?.mobileScale === 'number' && Number.isFinite(navbarCfg.mobileScale) ? navbarCfg.mobileScale : 1)
    : (typeof navbarCfg?.scale === 'number' && Number.isFinite(navbarCfg.scale) ? navbarCfg.scale : 1);
  const cmsNav = Array.isArray(siteContent?.global?.nav) ? siteContent.global.nav : [];
  const navItems = SITE_NAV_ITEMS.map((base) => {
    const match = cmsNav.find((n: any) => n?.id === base.id) as any;
    return {
      ...base,
      label: match?.label?.trim() || base.label,
      labelStyle: match?.labelStyle,
    };
  });
  const cmsSlides = siteContent?.home?.hero?.slides;
  const heroSlides = Array.isArray(cmsSlides) && cmsSlides.length > 0 ? cmsSlides : HERO_SLIDES;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>(() => {
    if (typeof window !== 'undefined') {
      const vw = window.innerWidth;
      const pad = vw >= 640 ? 48 : 32;
      return {
        width: Math.max(300, Math.min(1380, vw) - pad),
        height: vw >= 1024 ? 500 : 540,
      };
    }
    return { width: 1340, height: 500 };
  });
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);

  // Keep active index within bounds if slides are added/removed in CMS
  useEffect(() => {
    if (activeSlideIndex >= heroSlides.length) {
      setActiveSlideIndex(0);
    }
  }, [activeSlideIndex, heroSlides.length]);

  // Auto-advance slides every SLIDE_DURATION_MS (resets after manual navigation)
  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setTimeout(() => {
      setActiveSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, SLIDE_DURATION_MS);
    return () => clearTimeout(timer);
  }, [activeSlideIndex, heroSlides.length]);

  const handlePrevSlide = () => {
    setActiveSlideIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const handleNextSlide = () => {
    setActiveSlideIndex((prev) => (prev + 1) % heroSlides.length);
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 1) {
      touchStart.current = null;
      return;
    }
    touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || event.changedTouches.length !== 1 || window.matchMedia('(min-width: 640px)').matches) return;
    const deltaX = event.changedTouches[0].clientX - start.x;
    const deltaY = event.changedTouches[0].clientY - start.y;
    if (Math.abs(deltaX) < 50 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
    if (deltaX < 0) handleNextSlide();
    else handlePrevSlide();
  };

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
  }, []);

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

  const currentSlide = heroSlides[activeSlideIndex] || heroSlides[0];

  const xNotchStart = dimensions.width - effectiveNotchWidth;

  return (
    <section
      id="hero"
      className="w-full max-w-[1380px] mx-auto px-4 sm:px-6 pt-3 sm:pt-5"
    >
      <div
        ref={containerRef}
        className="relative w-full min-h-[540px] lg:min-h-[500px] lg:h-[500px] flex flex-col justify-between"
      >
        {/* 1. TOP-RIGHT OFFICIAL BRAND LOGO (Centered exactly inside the white notch) */}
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

        {/* 2. MATHEMATICAL SVG CURVED CONTAINER BACKGROUND + OFFICIAL WORLD MAP ASSET */}
        <svg
          width={dimensions.width}
          height={dimensions.height}
          viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
          className="absolute inset-0 w-full h-full pointer-events-none drop-shadow-[0_28px_54px_rgba(10,22,30,0.28)]"
        >
          <defs>
            {/* Deep Petrol Navy Gradient (#102333 Official Brand Core) */}
            <linearGradient id="heroMainGradient" x1="0%" y1="10%" x2="100%" y2="90%">
              <stop offset="0%" stopColor="#1E3F52" />
              <stop offset="45%" stopColor="#102333" />
              <stop offset="100%" stopColor="#08131C" />
            </linearGradient>
            <radialGradient id="heroLeftSpotlight" cx="32%" cy="48%" r="52%">
              <stop offset="0%" stopColor="#326482" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#102333" stopOpacity="0" />
            </radialGradient>
            <clipPath id="heroNotchClip">
              <path d={heroPath} />
            </clipPath>
          </defs>

          {/* Main Clipped Dark Hero Body + Official World Map Asset (/assets/aistudio/Asset_2_9ec3f5fc.svg) */}
          <g clipPath="url(#heroNotchClip)">
            <rect
              width={dimensions.width}
              height={dimensions.height}
              fill="url(#heroMainGradient)"
            />
            <rect
              width={dimensions.width}
              height={dimensions.height}
              fill="url(#heroLeftSpotlight)"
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

          {/* Outer Bevel Rim Stroke around the Curved Path */}
          <path
            d={heroPath}
            fill="none"
            stroke={showCadOverlay ? '#F26422' : 'rgba(255, 255, 255, 0.14)'}
            strokeWidth={showCadOverlay ? '2.2' : '1.5'}
          />

          {/* Optional CAD Geometry Overlay showing the 3 Fillet Circles of the Cutout Notch */}
          {showCadOverlay && (
            <g>
              <circle
                cx={xNotchStart - effectiveNotchRadius}
                cy={effectiveNotchRadius}
                r={effectiveNotchRadius}
                fill="none"
                stroke="#38BDF8"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              <circle
                cx={xNotchStart + effectiveNotchRadius}
                cy={effectiveNotchHeight - effectiveNotchRadius}
                r={effectiveNotchRadius}
                fill="rgba(242, 100, 34, 0.14)"
                stroke="#F26422"
                strokeWidth="1.8"
                strokeDasharray="4 3"
              />
              <circle
                cx={dimensions.width - effectiveNotchRadius}
                cy={effectiveNotchHeight + effectiveNotchRadius}
                r={effectiveNotchRadius}
                fill="none"
                stroke="#38BDF8"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              <line
                x1={xNotchStart}
                y1={0}
                x2={dimensions.width}
                y2={0}
                stroke="#F26422"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
            </g>
          )}
        </svg>

        {showCadOverlay && (
          <div
            className="absolute z-40 px-2.5 py-1 rounded bg-[#0A161E]/95 border border-[#F26422] text-[11px] font-mono text-[#F26422] shadow-lg pointer-events-none"
            style={{
              top: `${effectiveNotchHeight + 8}px`,
              right: '16px',
            }}
          >
            CONCAVE NOTCH: W={effectiveNotchWidth}px · H={effectiveNotchHeight}px · R_concave={effectiveNotchRadius}px (sweep=0)
          </div>
        )}

        {/* 3. TOP NAVIGATION BAR (Exact 5 Pages from Reference: خانه، سخت‌افزار، نرم‌افزار، شرکت، تماس) */}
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
              style={navScale !== 1 ? { transform: `scale(${navScale})`, transformOrigin: 'right center' } : undefined}
              className="hidden md:flex items-center gap-2 lg:gap-3 text-xs lg:text-[13px] font-bold text-slate-300 px-4 lg:px-5 py-2 rounded-full bg-black/20 backdrop-blur-md shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)] border border-white/10"
            >
              {navItems.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigatePage(item.id)}
                    className={`relative w-[76px] lg:w-[84px] py-1.5 text-center transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive ? 'text-white' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <span style={getTextStyleCss(item.labelStyle, isMobile)}>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="desktop-nav-underline"
                        transition={{ type: 'spring', stiffness: 320, damping: 28, mass: 0.9 }}
                        className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-11 lg:w-12 h-[3px] rounded-full bg-gradient-to-r from-[#FF7B3D] via-[#F26422] to-[#FF7B3D] shadow-[0_0_12px_rgba(242,100,34,0.85)]"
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

          {/* Mobile 5-Page Navigation Strip (< md) */}
          <nav
            aria-label="ناوبری موبایل"
            style={navScale !== 1 ? { transform: `scale(${navScale})`, transformOrigin: 'top center' } : undefined}
            className={`${isDesktop ? 'hidden' : 'flex'} items-center justify-between gap-1 overflow-hidden rounded-2xl bg-black/25 backdrop-blur-md p-1 border border-white/10`}
          >
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigatePage(item.id)}
                  className={`relative flex-1 py-1 px-2 rounded-xl text-[11px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                    isActive ? 'text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="mobile-nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.8 }}
                      className="absolute inset-0 rounded-xl bg-[#F26422] shadow-sm -z-10"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10" style={getTextStyleCss(item.labelStyle, isMobile)}>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </header>

        {/* 4. MAIN HERO SPLIT: Right (Typography + CTA + Sunken Vertical Dots) | Left (Protruding 3D Isometric Platform) */}
        <div
          className="relative z-20 grid grid-cols-1 lg:grid-cols-12 items-center gap-5 px-4 sm:px-10 pb-5 pt-6 sm:pt-7 lg:pt-0 flex-1"
          dir="rtl"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={() => { touchStart.current = null; }}
        >
          {/* Right Column in RTL (5 cols): Display Headline, Subtitle, Primary CTA & Recessed Vertical Carousel Dots */}
          <div className="lg:col-span-5 flex items-center justify-start gap-5 pr-1 lg:pr-2">
            {/* Vertical Pagination Dots inside a Sunken Dark Capsule Trench */}
            <div
              className="ds-dark-recessed-well hidden sm:flex flex-col items-center gap-2.5 px-2 py-3 rounded-full shrink-0"
              role="tablist"
              aria-label="اسلایدهای معرفی"
            >
              {heroSlides.map((slide, idx) => {
                const isCurrent = idx === activeSlideIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    aria-label={`اسلاید ${idx + 1}: ${slide.titleLine1}`}
                    onClick={() => setActiveSlideIndex(idx)}
                    className={`relative rounded-full transition-all duration-300 cursor-pointer overflow-hidden ${
                      isCurrent
                        ? 'w-2.5 h-9 bg-white/15 shadow-[inset_0_1px_3px_rgba(0,0,0,0.45),0_0_10px_rgba(242,100,34,0.28)] ring-1 ring-[#F26422]/40'
                        : 'w-1.5 h-1.5 bg-slate-500/50 hover:bg-slate-400'
                    }`}
                  >
                    {isCurrent && (
                      <motion.span
                        key={`desk-fill-${activeSlideIndex}`}
                        aria-hidden="true"
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{ duration: SLIDE_DURATION_MS / 1000, ease: 'linear' }}
                        style={{ transformOrigin: 'top center' }}
                        className="absolute inset-0 rounded-full bg-gradient-to-b from-[#FF9A5C] via-[#F26422] to-[#D95114] shadow-[0_0_12px_#F26422]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Animated Hero Copy & Primary Protruding CTA */}
            <div className="flex flex-col items-start text-right max-w-[560px] min-w-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide.id}
                  style={{ paddingBottom: '0px' }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: 'easeInOut' }}
                >
                  {/* Reference Eyebrow Tag */}
                  <div className="ds-dark-recessed-well inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-0.5 rounded-full text-[9.5px] sm:text-[10.5px] font-bold text-slate-300 mb-2 sm:mb-2.5 border border-white/10">
                    <span>{currentSlide.eyebrow}</span>
                  </div>

                  <h1
                    className={`text-white font-extrabold leading-snug sm:leading-[1.32] tracking-tight mb-3.5 sm:mb-5 ${
                      currentSlide.id === 3 || currentSlide.id === 4
                        ? 'text-[19px] sm:text-2xl lg:text-[27px] xl:text-[33px] whitespace-nowrap'
                        : currentSlide.id === 0
                        ? 'text-[18px] sm:text-[22px] lg:text-[25px] xl:text-[30px]'
                        : 'text-xl sm:text-2xl lg:text-3xl xl:text-[38px]'
                    }`}
                    style={{ textWrap: 'balance' }}
                  >
                    {currentSlide.id === 3 || currentSlide.id === 4 ? (
                      <>
                        <span>{currentSlide.titleLine1}</span>{' '}
                        <span>
                          {currentSlide.line2Prefix ? `${currentSlide.line2Prefix} ` : ''}
                          <span className="ds-text-orange-3d inline-block font-black tracking-normal px-1">
                            {currentSlide.highlight}
                          </span>
                          {currentSlide.titleLine2 ? ` ${currentSlide.titleLine2}` : ''}
                        </span>
                      </>
                    ) : (
                      <>
                        <span
                          className={`block ${currentSlide.id === 0 ? 'sm:whitespace-nowrap' : ''}`}
                          style={getTextStyleCss((currentSlide as any).line1Style, isMobile)}
                        >
                          {currentSlide.titleLine1}
                        </span>
                        <span
                          className="block mt-1"
                          style={getTextStyleCss((currentSlide as any).line2Style, isMobile)}
                        >
                          {currentSlide.line2Prefix ? `${currentSlide.line2Prefix} ` : ''}
                          <span className="ds-text-orange-3d inline-block font-black tracking-normal px-1">
                            {currentSlide.highlight}
                          </span>
                          {currentSlide.titleLine2 ? ` ${currentSlide.titleLine2}` : ''}
                        </span>
                      </>
                    )}
                  </h1>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Left Column in RTL (7 cols): Protruding 3D Isometric GPS Dashboard Platform */}
          <div className="lg:col-span-7 relative flex flex-col items-center justify-center gap-3">
            {heroSlides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handleNextSlide}
                  aria-label="اسلاید بعدی"
                  className="group absolute -left-1.5 top-1/2 z-30 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#09151E]/65 border border-white/20 backdrop-blur-sm shadow-md p-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26422] sm:hidden"
                >
                  <SlideArrowWedge
                    direction="left"
                    fillActive
                    fillKey={activeSlideIndex}
                    durationMs={SLIDE_DURATION_MS}
                  />
                </button>
                <button
                  type="button"
                  onClick={handlePrevSlide}
                  aria-label="اسلاید قبلی"
                  className="group absolute -right-1.5 top-1/2 z-30 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#09151E]/65 border border-white/20 backdrop-blur-sm shadow-md p-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26422] sm:hidden"
                >
                  <SlideArrowWedge
                    direction="right"
                    fillActive
                    fillKey={activeSlideIndex}
                    durationMs={SLIDE_DURATION_MS}
                  />
                </button>
              </>
            )}
            <IsometricHeroDashboard
              showCadOverlay={showCadOverlay}
              imageSrc={currentSlide.image}
              imageAlt={currentSlide.imageAlt}
              imageRotate={
                isMobile && typeof (currentSlide as any).mobileImageRotate === 'number'
                  ? (currentSlide as any).mobileImageRotate
                  : (typeof (currentSlide as any).imageRotate === 'number' ? (currentSlide as any).imageRotate : 0)
              }
              imageScale={
                isMobile && typeof (currentSlide as any).mobileImageScale === 'number'
                  ? (currentSlide as any).mobileImageScale
                  : (typeof (currentSlide as any).imageScale === 'number' ? (currentSlide as any).imageScale : 1)
              }
              imageOffsetX={
                isMobile && typeof (currentSlide as any).mobileImageOffsetX === 'number'
                  ? (currentSlide as any).mobileImageOffsetX
                  : (typeof (currentSlide as any).imageOffsetX === 'number' ? (currentSlide as any).imageOffsetX : 0)
              }
              imageOffsetY={
                isMobile && typeof (currentSlide as any).mobileImageOffsetY === 'number'
                  ? (currentSlide as any).mobileImageOffsetY
                  : (typeof (currentSlide as any).imageOffsetY === 'number' ? (currentSlide as any).imageOffsetY : 0)
              }
              imageOpacity={
                isMobile && typeof (currentSlide as any).mobileImageOpacity === 'number'
                  ? (currentSlide as any).mobileImageOpacity
                  : (typeof (currentSlide as any).imageOpacity === 'number' ? (currentSlide as any).imageOpacity : 1)
              }
              imageFlipX={
                isMobile && typeof (currentSlide as any).mobileImageFlipX === 'boolean'
                  ? (currentSlide as any).mobileImageFlipX
                  : Boolean((currentSlide as any).imageFlipX)
              }
              imageFit={
                isMobile && ((currentSlide as any).mobileImageFit === 'cover' || (currentSlide as any).mobileImageFit === 'contain')
                  ? (currentSlide as any).mobileImageFit
                  : ((currentSlide as any).imageFit === 'cover' ? 'cover' : 'contain')
              }
            />

          </div>
        </div>
      </div>
    </section>
  );
};

