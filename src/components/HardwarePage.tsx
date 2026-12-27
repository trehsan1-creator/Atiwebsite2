import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Cpu,
  Satellite,
  Radio,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
} from 'lucide-react';
import { SitePageId } from './CurvedHeroSection';
import { SubPageCurvedHeader } from './SubPageCurvedHeader';
import { HeroNotchParams } from '../utils/curveGeometry';
import { PRODUCT_DETAILS_DATABASE } from './ProductDetailPage';
import { useSiteContent, getTextStyleCss, useIsMobile } from '../lib/content';

/**
 * 4 Slogan Slides rotating every 4 seconds:
 * Line 1: Bold main slogan
 * Line 2: Regular telemetry / hardware context
 */
const HARDWARE_SLOGAN_SLIDES = [
  {
    part1: 'خودروی شما،',
    part2: 'همیشه تحت کنترل',
    subtitle: 'پایش زنده موقعیت، سرعت و وضعیت مسیر با تله‌متری پیشرفته',
  },
  {
    part1: 'امنیت هوشمند،',
    part2: 'در هر لحظه',
    subtitle: 'هشدارهای آنی، سنسورهای ضدسرقت و محافظت پیوسته از خودرو',
  },
  {
    part1: 'یک قدم جلوتر از تهدید،',
    part2: 'یک سطح بالاتر از امنیت',
    subtitle: 'سیستم هوشمند تشخیص لرزش، ضربه و قطع برق باتری',
  },
  {
    part1: 'ردیابی دقیق،',
    part2: 'اطمینان پایدار',
    subtitle: 'موقعیت‌یابی ماهواره‌ای بدون افت سیگنال در تمامی جاده‌های کشور',
  },
];

/**
 * 4 Telemetry Feature Items displayed in the horizontal strip between Hero and Slogan Banner
 */
const HARDWARE_PILL_BADGES = [
  { id: 'hw-strip-1', label: 'ارتباط بدون قطعی در سراسر جاده‌ها', icon: Radio },
  { id: 'hw-strip-2', label: 'دقت موقعیت‌یابی زیر ۲.۵ متر', icon: Satellite },
  { id: 'hw-strip-3', label: 'یکپارچگی مستقیم با MyFarzam', icon: Cpu },
  { id: 'hw-strip-4', label: 'سنسور هوشمند لرزش و ضدسرقت', icon: ShieldCheck },
];

interface HardwarePageProps {
  heroCurveConfig: Omit<HeroNotchParams, 'width' | 'height'>;
  showCadOverlay?: boolean;
  onNavigatePage: (
    page: SitePageId,
    options?: { service?: string; model?: string; softwareTab?: string; productId?: string }
  ) => void;
  onOpenLoginModal: () => void;
}

export const HardwarePage: React.FC<HardwarePageProps> = ({
  heroCurveConfig,
  showCadOverlay = false,
  onNavigatePage,
  onOpenLoginModal,
}) => {
  const siteContent = useSiteContent();
  const isMobile = useIsMobile();
  const hwHeader = (siteContent?.hardware?.header || {}) as Record<string, any>;
  const hwBanner = (siteContent?.hardware?.banner || {}) as Record<string, any>;
  const hwBadges = Array.isArray(siteContent?.hardware?.badges) && siteContent.hardware.badges.length > 0
    ? siteContent.hardware.badges.map((label: string, idx: number) => ({
        id: `hw-strip-${idx}`,
        label,
        icon: HARDWARE_PILL_BADGES[idx % HARDWARE_PILL_BADGES.length].icon,
      }))
    : HARDWARE_PILL_BADGES;
  const hwSloganSlides = Array.isArray(siteContent?.hardware?.sloganSlides) && siteContent.hardware.sloganSlides.length > 0
    ? siteContent.hardware.sloganSlides
    : HARDWARE_SLOGAN_SLIDES;
  const hwBannerImg = (hwBanner.image || '').trim() || '/assets/aistudio/hardware_chip_banner.jpg';
  const hwBannerAlt = (hwBanner.imageAlt || '').trim() || 'چیپست و سخت‌افزار صنعتی تله‌متری آتی فرزام';
  const hwBannerBadge = (hwBanner.badge || '').trim() || 'آتی فرزام ایرانیان';
  const hwTag = hwHeader.tag || 'سخت‌افزار و تله‌متری';
  const hwLine1 = hwHeader.titleLine1 || 'سخت‌افزارهای ردیابی';
  const hwHighlight1 = hwHeader.highlightWord || 'GPS';
  const hwLine2 = hwHeader.titleLine2 || 'انتخاب بر اساس خروجی نرم‌افزاری در';
  const hwHighlight2 = hwHeader.highlightWord2 || 'MyFarzam';
  const cmsModels = Array.isArray(siteContent?.hardware?.models) ? siteContent.hardware.models : [];
  const catalogCards = Object.values(PRODUCT_DETAILS_DATABASE).map((card) => {
    const cmsMatch = cmsModels.find((m: any) => m?.id === card.id) as Record<string, any> | undefined;
    if (!cmsMatch) return card;
    return {
      ...card,
      name: typeof cmsMatch.name === 'string' && cmsMatch.name.trim() ? cmsMatch.name.trim() : card.name,
      image: typeof cmsMatch.image === 'string' && cmsMatch.image.trim() ? cmsMatch.image.trim() : card.image,
      seriesCode: typeof cmsMatch.code === 'string' && cmsMatch.code.trim() ? cmsMatch.code.trim() : card.seriesCode,
    };
  });

  // Slogan rotation: changes every 4 seconds as requested
  const [currentSlide, setCurrentSlide] = useState(0);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % hwSloganSlides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [hwSloganSlides.length]);

  const openProductPage = (id: string) => {
    onNavigatePage('hardware', { productId: id });
  };

  const product = PRODUCT_DETAILS_DATABASE['fleet-acc-series'];

  return (
    <div className="w-full space-y-12 pb-16" dir="rtl">
      {/* 1. Subpage Curved Header with Site Navigation */}
      <SubPageCurvedHeader
        activePage="hardware"
        onNavigatePage={onNavigatePage}
        onOpenLoginModal={onOpenLoginModal}
        heroCurveConfig={heroCurveConfig}
        showCadOverlay={showCadOverlay}
        tag={hwTag}
        title={
          <>
            <span
              className="block font-black text-white"
              style={getTextStyleCss(hwHeader.line1Style, isMobile)}
            >
              <span style={getTextStyleCss(hwHeader.titleLine1Style, isMobile)}>{hwLine1}</span>{' '}
              <bdi
                dir="ltr"
                className="font-sans font-black tracking-tight inline-block ds-text-orange-3d pl-1"
                style={getTextStyleCss(hwHeader.highlightWordStyle, isMobile)}
              >
                {hwHighlight1}
              </bdi>
              <span className="text-slate-400 font-normal select-none">؛</span>
            </span>
            <span
              className="block mt-1 sm:mt-1.5 font-normal text-slate-200/90 text-[0.575em] tracking-normal"
              style={getTextStyleCss(hwHeader.line2Style, isMobile)}
            >
              <span style={getTextStyleCss(hwHeader.titleLine2Style, isMobile)}>{hwLine2}</span>{' '}
              <bdi
                dir="ltr"
                className="font-sans font-bold tracking-tight inline-block ds-text-orange-3d px-1"
                style={getTextStyleCss(hwHeader.highlightWord2Style, isMobile)}
              >
                {hwHighlight2}
              </bdi>
            </span>
          </>
        }
      />

      {/* 2. Page Content: Horizontal Feature Strip + Cinematic Slogan Banner + 6-Cards Hardware Showcase + FAQ */}
      <div className="w-full max-w-[1380px] mx-auto px-4 sm:px-6 space-y-12">
        {/* Horizontal Feature Bar (matching Home page strip between hero and banner) */}
        <div
          style={{
            backgroundColor: '#bdc6d6',
            borderStyle: 'none',
            borderWidth: '0px',
          }}
          className="relative z-20 -mt-2 sm:-mt-4 rounded-[22px] bg-[#bdc6d6] border-none px-3 sm:px-6 py-3 lg:py-2.5 shadow-[0_10px_24px_-8px_rgba(14,31,42,0.08),inset_0_2px_4px_rgba(16,35,51,0.06)]"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-2.5 gap-x-2 sm:gap-x-3 lg:gap-2 items-center">
            {hwBadges.map((item) => {
              const IconComponent = item.icon;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-start lg:justify-center gap-2 px-1.5 sm:px-2.5 py-1.5 sm:py-2 select-none"
                >
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-white shadow-[0_2px_5px_rgba(14,31,42,0.07)] flex items-center justify-center shrink-0 text-[#0E1F2A]">
                    <IconComponent className="w-3.5 h-3.5 text-[#F26422]" />
                  </div>
                  <span className="text-[11px] sm:text-xs lg:text-[12.5px] xl:text-[13px] font-bold text-[#142B39] whitespace-nowrap">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ======================================================== */}
        {/* CINEMATIC VISUAL SLOGAN BANNER (بنر تصویری با حالت شعاری) */}
        {/* ======================================================== */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="w-full max-w-5xl mx-auto relative rounded-3xl overflow-hidden border border-slate-200/90 shadow-[0_20px_50px_rgba(16,35,51,0.12)] group"
        >
          {/* Background Image: Electronic Telemetry Hardware Microchip */}
          <div className="absolute inset-0 z-0">
            <img
              src={hwBannerImg}
              alt={hwBannerAlt}
              className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-1000 ease-out"
              loading="lazy"
              decoding="async"
            />
            {/* Navy Overlay with 40% Opacity (لایه سورمه‌ای ۴۰ درصد) */}
            <div className="absolute inset-0 bg-[#0C1A27]/40" />
            {/* Soft text-legibility gradient on the right side in RTL, crystal clear on the left for glassy badges */}
            <div className="absolute inset-0 bg-gradient-to-l from-[#0C1A27]/90 via-[#0C1A27]/40 to-transparent" />
          </div>

          {/* Slogan Content Layer: Right side text, Left side 4 glassy vertical badges */}
          <div className="relative z-10 p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 lg:gap-8 min-h-[320px] sm:min-h-[360px]">
            {/* Right Side: Brand Badge & Slogan Carousel */}
            <div className="flex flex-col items-start justify-center text-right flex-1 max-w-2xl">
              {/* Brand Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-orange-400 text-xs sm:text-sm font-bold mb-4 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-[#F26422] animate-pulse" />
                <span className="text-white font-black">{hwBannerBadge}</span>
              </div>

              {/* Main Hardware Title - Sliding Carousel (Every 4 seconds) */}
              <div className="w-full min-h-[96px] sm:min-h-[105px] lg:min-h-[115px] flex flex-col justify-center">
                <AnimatePresence mode="wait">
                  <motion.h2
                    key={currentSlide}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className="leading-tight tracking-tight text-right"
                  >
                    {/* First Line: Main Slogan (BOLD) */}
                    <span className="block text-xl sm:text-2xl lg:text-3xl xl:text-4xl font-black text-white">
                      <span>{hwSloganSlides[currentSlide % hwSloganSlides.length].part1}</span>{' '}
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF7B3D] via-[#F26422] to-[#FFA775]">
                        {hwSloganSlides[currentSlide % hwSloganSlides.length].part2}
                      </span>
                    </span>

                    {/* Second Line: Defined Hardware / Telemetry Context (REGULAR - font-normal) */}
                    <span className="block mt-2 sm:mt-2.5 text-sm sm:text-base lg:text-lg text-slate-200/90 font-normal leading-relaxed">
                      {hwSloganSlides[currentSlide % hwSloganSlides.length].subtitle}
                    </span>
                  </motion.h2>
                </AnimatePresence>

                {/* Slide Progress Dots / Indicators */}
                <div className="flex items-center gap-1.5 mt-3">
                  {hwSloganSlides.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrentSlide(idx)}
                      aria-label={`اسلاید ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
                        idx === currentSlide
                          ? 'w-7 bg-gradient-to-r from-[#FF7B3D] to-[#F26422]'
                          : 'w-2 bg-white/25 hover:bg-white/40'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ======================================================== */}
        {/* 6-CARDS HARDWARE SHOWCASE GRID (Collapsed by default)   */}
        {/* ======================================================== */}
        <section id="hardware-catalog" className="space-y-6">
          <div className="text-right">
            <h2 className="ds-text-debossed text-xl sm:text-2xl lg:text-[26px] font-black tracking-tight">
              نبض هوشمند ناوگان؛ سخت‌افزارهای پیشرفته تله‌متری
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 items-stretch">
            {catalogCards.map((card) => (
              <article
                key={card.id}
                role="button"
                tabIndex={0}
                onClick={() => openProductPage(card.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openProductPage(card.id);
                  }
                }}
                className="relative rounded-[20px] sm:rounded-[28px] overflow-hidden text-white p-3 sm:p-6 transition-transform duration-300 flex flex-col justify-between group cursor-pointer bg-gradient-to-br from-[#0B1E2E]/92 via-[#06121B]/90 to-[#121A20]/92 border border-white/15 hover:border-[#F26422]/60 shadow-[0_12px_35px_rgba(0,0,0,0.22),inset_0_1px_1px_rgba(255,255,255,0.22)] hover:shadow-[0_18px_45px_rgba(242,100,34,0.22),inset_0_1px_1px_rgba(255,255,255,0.28)] hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-[#F26422]/60"
              >
                {/* Subtle Navy & Orange Ambient Gradient Lighting */}
                <div
                  className="absolute inset-0 pointer-events-none overflow-hidden rounded-[20px] sm:rounded-[28px]"
                  aria-hidden="true"
                >
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(135deg, rgba(25, 70, 110, 0.35) 0%, rgba(8, 20, 30, 0.08) 45%, rgba(242, 100, 34, 0.14) 100%)',
                    }}
                  />
                  <div
                    className="absolute -top-16 -right-16 w-64 h-64 rounded-full opacity-40 group-hover:opacity-55 transition-opacity"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(30,85,135,0.7) 0%, rgba(14,35,53,0.3) 50%, transparent 75%)',
                    }}
                  />
                  <div
                    className="absolute -bottom-16 -left-16 w-60 h-60 rounded-full opacity-22 group-hover:opacity-35 transition-opacity"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(242,100,34,0.4) 0%, rgba(255,123,61,0.18) 40%, transparent 70%)',
                    }}
                  />
                </div>

                {/* 3D Device Image Showcase */}
                <div className="relative h-24 sm:h-48 flex items-center justify-center my-1 sm:my-2">
                  <div
                    className="absolute -inset-4 pointer-events-none opacity-50 transition-opacity duration-300 group-hover:opacity-75"
                    style={{
                      background:
                        'radial-gradient(ellipse 58% 48% at 50% 50%, rgba(242, 100, 34, 0.55) 0%, rgba(242, 100, 34, 0.24) 42%, rgba(242, 100, 34, 0.06) 72%, transparent 100%)',
                    }}
                  />
                  <img
                    src={card.image}
                    alt={card.name}
                    loading="lazy"
                    decoding="async"
                    className="relative z-10 max-h-20 sm:max-h-40 max-w-full object-contain filter drop-shadow-[0_10px_20px_rgba(0,0,0,0.85)] sm:drop-shadow-[0_15px_30px_rgba(0,0,0,0.9)] transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                {/* Title */}
                <div className="relative z-10 text-right space-y-1 mt-1 sm:mt-2">
                  <h3 className="text-[12px] sm:text-lg font-black text-white leading-tight sm:leading-snug group-hover:text-[#FF7B3D] transition-colors">
                    {card.name}
                  </h3>
                  <bdi dir="ltr" className="block text-xs font-semibold tracking-wide text-slate-300">{card.seriesCode}</bdi>
                </div>

                {/* Dedicated Page Link Affordance Bar */}
                <div className="relative z-10 mt-2.5 sm:mt-3.5 pt-2 sm:pt-3 border-t border-white/10 flex items-center justify-between gap-1.5 text-xs font-bold text-slate-300 group-hover:text-white transition-colors select-none">
                  <span className="text-[9.5px] sm:text-xs font-black text-slate-200 group-hover:text-white truncate">
                    <span className="sm:hidden">مشاهده مشخصات</span>
                    <span className="hidden sm:inline">مشاهده توضیحات و مشخصات کامل</span>
                  </span>
                  <div className="w-5 h-5 sm:w-7 sm:h-7 rounded-full flex items-center justify-center bg-white/5 border border-white/10 text-slate-300 transition-all duration-300 group-hover:bg-[#F26422] group-hover:border-[#F26422] group-hover:text-white group-hover:-translate-x-0.5 shrink-0">
                    <ArrowLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ======================================================== */}
        {/* FAQ SECTION FOR HARDWARE                                 */}
        {/* ======================================================== */}
        <section className="ds-neumorphic-card rounded-[32px] p-6 sm:p-8 border border-white space-y-4">
          <h2 className="text-lg sm:text-xl font-black text-[#0E1F2A]">
            سوالات متداول درباره دستگاه‌ها و نصب
          </h2>

          <div className="space-y-3">
            {product.faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl border border-black/5 bg-[#F7F9FB] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full p-4 flex items-center justify-between text-right cursor-pointer"
                  >
                    <span className="text-xs sm:text-sm font-black text-[#0E1F2A]">{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#F26422] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#526574] shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 text-xs text-[#526574] leading-relaxed font-medium border-t border-black/5">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
