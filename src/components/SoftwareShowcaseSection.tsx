import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  MapPin,
  BarChart3,
  ShieldAlert,
  Flame,
} from 'lucide-react';
import { BrandWedgeIcon } from './BrandWedgeIcon';
import { useSiteContent } from '../lib/content';
import { CONTENT_ICONS } from '../lib/icons';

const SOFTWARE_SLIDES = [
  {
    src: '/assets/aistudio/Screenshot_2026-11-05_135617_2c203b72.webp',
    alt: 'رابط کاربری زنده سامانه ردیابی نقشه MyFarzam',
    hasRadar: true,
  },
  {
    src: '/assets/aistudio/Screenshot_2026-11-05_141647_38462301.webp',
    alt: 'داشبورد مدیریتی و نمودارهای تحلیلی سامانه MyFarzam',
    hasRadar: false,
  },
  {
    src: '/assets/aistudio/geofence_mashhad.webp',
    alt: 'تعریف محدوده‌های مجاز (Geofence) روی نقشه مشهد در سامانه MyFarzam',
    hasRadar: false,
  },
  {
    src: '/assets/aistudio/software_heatmap.webp',
    alt: 'نقشه حرارتی تحلیل تردد و تمرکز ناوگان در سامانه MyFarzam',
    hasRadar: false,
  },
];

export const SOFTWARE_3D_STEPS = [
  {
    step: 0,
    num: '01',
    icon: MapPin,
    title: 'نقشهٔ زنده',
    desc: 'موقعیت لحظه‌ای ناوگان روی نقشه با مسیر و پین پویا',
    headLeft: 'LIVE MAP · NEYSHABUR',
    headPill: 'MYFARZAM GIS',
    kpis: [
      { val: '۱۲.۷ V', label: 'ولتاژ باتری (لحظه‌ای)', ltr: true },
      { val: 'متوقف (P)', label: 'وضعیت خودرو', ltr: false },
      { val: '۹۷ km', label: 'مسافت طی شده', ltr: true },
    ],
  },
  {
    step: 1,
    num: '02',
    icon: BarChart3,
    title: 'داشبورد مدیریتی',
    desc: 'شاخص‌های کلیدی، نمودار پیمایش و مقایسهٔ دوره‌ها',
    headLeft: 'ANALYTICS DASHBOARD',
    headPill: 'هفت روز اخیر',
    kpis: [
      { val: '۲,۵۰۰+ km', label: 'بیشترین مسافت طی شده', ltr: false },
      { val: '۱۵۰ km/h', label: 'حداکثر سرعت ثبت‌شده', ltr: false },
      { val: '۷۵۰+', label: 'پایش توقف‌های ناوگان', ltr: false },
    ],
  },
  {
    step: 2,
    num: '03',
    icon: ShieldAlert,
    title: 'محدوده‌های مجاز',
    desc: 'رسم ژئوفنس دایره‌ای و چندضلعی با هشدار خروج',
    headLeft: 'GEOFENCE',
    headPill: 'ALERT',
    kpis: [
      { val: '۴', label: 'محدودهٔ فعال', ltr: false },
      { val: '۲', label: 'هشدار خروج', ltr: false },
      { val: '۱۵ s', label: 'تأخیر اعلان', ltr: false },
    ],
  },
  {
    step: 3,
    num: '04',
    icon: Flame,
    title: 'نقشه حرارتی',
    desc: 'تحلیل بصری کانون‌های پرتردد و توقف ناوگان در سطح کشور',
    headLeft: 'HEATMAP',
    headPill: 'ANALYTICS',
    kpis: [
      { val: '۲ کانون اصلی', label: 'نقاط پرتردد ناوگان', ltr: false },
      { val: 'تهران و خراسان', label: 'پهنه تمرکز تردد', ltr: false },
      { val: '۱ ماهه', label: 'بازه تحلیل حرارتی', ltr: false },
    ],
  },
];

export const SoftwareShowcaseSection: React.FC = () => {
  const siteContent = useSiteContent();
  const [activeSwStep, setActiveSwStep] = useState<number>(0);

  const swCfg = (siteContent?.software?.showcase || {}) as Record<string, any>;
  const cmsSteps = swCfg.steps;
  const swSteps = Array.isArray(cmsSteps) && cmsSteps.length > 0
    ? cmsSteps.map((s: any, idx: number) => ({
        ...SOFTWARE_3D_STEPS[idx % SOFTWARE_3D_STEPS.length],
        ...s,
        step: idx,
        icon: CONTENT_ICONS[s.icon] || SOFTWARE_3D_STEPS[idx % SOFTWARE_3D_STEPS.length].icon,
      }))
    : SOFTWARE_3D_STEPS;
  const swKicker = (swCfg.kicker || '').trim() || 'پلتفرم نرم‌افزاری MyFarzam';
  const swTitle = (swCfg.title || '').trim() || 'ناوگان خود را با داده‌های دقیق مدیریت کنید';

  // Preload & decode all showcase screenshots once mounted for zero-flicker smooth transitions
  useEffect(() => {
    SOFTWARE_SLIDES.forEach((slide) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = slide.src;
    });
  }, []);

  return (
    <div className="relative group/showcase">
      {/* Subtle Ambient Navy & Orange Radiant Glow underneath the Glass Card (pure radial gradients, zero blur filter) */}
      <div
        className="absolute -inset-4 sm:-inset-8 pointer-events-none rounded-[44px] -z-10 opacity-60 select-none transition-opacity duration-500"
        aria-hidden="true"
      >
        {/* Deep Navy/Petrol Ambient Glow on Right & Center */}
        <div className="absolute -top-10 right-0 w-3/4 h-3/4 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(20,43,59,0.75)_0%,rgba(10,22,30,0.35)_45%,transparent_72%)]" />
        {/* Subtle Warm Brand Orange Ambient Glow on Left & Bottom */}
        <div className="absolute -bottom-8 -left-4 w-1/2 h-3/5 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(242,100,34,0.38)_0%,rgba(255,123,61,0.16)_42%,transparent_72%)]" />
      </div>

      <section
        id="software-showcase"
        className="rounded-[34px] ds-navbar-glass text-white p-4 sm:p-10 transition-all duration-300 relative overflow-hidden"
      >
        {/* Subtle Inner Navy & Orange Gradient Atmosphere under the glass content */}
        <div
          className="absolute inset-0 pointer-events-none z-0 rounded-[34px] bg-gradient-to-br from-[#102333]/50 via-transparent to-[#F26422]/15"
          aria-hidden="true"
        />
        {/* Soft Orange Corner Flare in Bottom-Left under glass */}
        <div
          className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(242,100,34,0.22)_0%,rgba(255,123,61,0.10)_45%,transparent_72%)] pointer-events-none z-0"
          aria-hidden="true"
        />
        {/* Soft Petrol-Navy Radial Flare in Top-Right under glass */}
        <div
          className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-[radial-gradient(circle,rgba(30,67,94,0.32)_0%,rgba(16,35,51,0.18)_45%,transparent_72%)] pointer-events-none z-0"
          aria-hidden="true"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          {/* Right Column in RTL (5 cols): 4 Interactive Steps */}
          <div className="lg:col-span-5 space-y-4">
            <div className="ds-dark-recessed-well inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-extrabold text-[#FF7B3D] border border-white/10">
              <BrandWedgeIcon className="w-2.5 h-2.5" />
              <span>{swKicker}</span>
            </div>

            <h2 className="ds-text-sculpted-dark text-base sm:text-lg lg:text-xl font-extrabold leading-snug">
              {swTitle}
            </h2>

            <div className="hidden lg:block space-y-2.5 pt-1" role="tablist" aria-label="بخش‌های سامانه MyFarzam">
              {swSteps.map((item, idx) => {
                const isSelected = activeSwStep === idx;
                const StepIcon = item.icon;
                return (
                  <button
                    key={item.title}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveSwStep(idx)}
                    className={`relative w-full text-right rounded-2xl p-2.5 sm:p-3 flex items-center gap-3.5 transition-colors duration-300 cursor-pointer group select-none ${
                      isSelected ? 'text-white' : 'ds-dark-recessed-well border border-white/5 hover:border-white/20'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="swShowcaseActiveCard"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-2xl bg-gradient-to-l from-[#FF7B3D]/20 to-white/5 border border-[#F26422] shadow-[0_10px_24px_rgba(0,0,0,0.3)] pointer-events-none"
                        aria-hidden="true"
                      />
                    )}
                    <div
                      className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                        isSelected
                          ? 'bg-gradient-to-tr from-[#F26422] to-[#FF7B3D] text-white shadow-lg shadow-[#F26422]/40 ring-2 ring-[#FF7B3D]/50 scale-105'
                          : 'bg-[#07111A] text-slate-400 group-hover:text-white border border-white/10 group-hover:border-white/25 group-hover:bg-white/5'
                      }`}
                    >
                      <StepIcon className="w-5 h-5 shrink-0" />
                    </div>
                    <div className="relative z-10 flex-1">
                      <div
                        className={`text-sm font-extrabold transition-colors duration-300 ${
                          isSelected ? 'text-white' : 'text-slate-300 group-hover:text-white'
                        }`}
                      >
                        {item.title}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Left Column in RTL (7 cols): 3D Stage Panel flush edge-to-edge */}
          <div className="lg:col-span-7 flex flex-col items-center">
            <div className="w-full rounded-[26px] ds-dark-recessed-well border border-white/15 overflow-hidden shadow-[inset_0_4px_12px_rgba(0,0,0,0.5)]">
              {/* Mobile-Only 4-Option Segmented Control: Circular Buttons with Icons (No Numbers) */}
              <div
                className="grid grid-cols-4 gap-1 sm:gap-2 px-2.5 sm:px-3 pt-3 pb-2.5 lg:hidden border-b border-white/10"
                role="tablist"
                aria-label="بخش‌های سامانه MyFarzam"
                dir="rtl"
              >
                {swSteps.map((item, idx) => {
                  const isSelected = activeSwStep === idx;
                  const StepIcon = item.icon;
                  return (
                    <button
                      key={item.title}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setActiveSwStep(idx)}
                      className="flex flex-col items-center gap-1.5 transition-all cursor-pointer select-none group text-center"
                    >
                      <div className="relative w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center">
                        {isSelected && (
                          <motion.span
                            layoutId="swShowcaseMobileActiveRing"
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                            className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#F26422] to-[#FF7B3D] shadow-lg shadow-[#F26422]/40 ring-2 ring-[#FF7B3D]/50"
                            aria-hidden="true"
                          />
                        )}
                        <div
                          className={`relative z-10 w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                            isSelected
                              ? 'text-white scale-105'
                              : 'bg-[#07111A] text-slate-400 hover:text-white border border-white/10 hover:border-white/25 hover:bg-white/5'
                          }`}
                        >
                          <StepIcon className="w-5 h-5 shrink-0" />
                        </div>
                      </div>
                      <span
                        className={`text-xs font-bold leading-tight transition-colors text-center ${
                          isSelected ? 'text-[#FF7B3D]' : 'text-slate-400 group-hover:text-slate-200'
                        }`}
                      >
                        {item.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Panel Visual Body (Locked to 1252/700 matching primary dashboard — zero dark gap, silky cross-fade) */}
              <div className="w-full aspect-[1252/700] bg-[#09141D] overflow-hidden relative">
                {swSteps.map((step, idx) => {
                  const baseSlide = SOFTWARE_SLIDES[idx % SOFTWARE_SLIDES.length];
                  const slide = {
                    ...baseSlide,
                    src: (typeof (step as any).image === 'string' && (step as any).image.trim()) || baseSlide.src,
                    alt: (typeof (step as any).imageAlt === 'string' && (step as any).imageAlt.trim()) || baseSlide.alt,
                  };
                  const isActive = activeSwStep === idx;
                  return (
                    <motion.div
                      key={`${idx}-${slide.src}`}
                      initial={false}
                      animate={{
                        opacity: isActive ? 1 : 0,
                        scale: isActive ? 1 : 0.985,
                        y: isActive ? 0 : 8,
                      }}
                      transition={{
                        duration: 0.42,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      aria-hidden={!isActive}
                      className={`absolute inset-0 w-full h-full overflow-hidden group will-change-[opacity,transform] ${
                        isActive ? 'z-10 pointer-events-auto' : 'z-0 pointer-events-none'
                      }`}
                    >
                      <img
                        src={slide.src}
                        alt={slide.alt}
                        className="w-full h-full object-cover object-center block transition-transform duration-500 ease-out group-hover:scale-[1.01]"
                        loading="eager"
                        decoding="async"
                      />
                      {slide.hasRadar && (
                        <div className="absolute top-[51.7%] left-[42.8%] -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                          <span className="relative flex h-6 w-6 sm:h-7 sm:w-7">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F26422] opacity-40" />
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 sm:h-3 sm:w-3 m-auto bg-[#F26422] shadow-[0_0_10px_#F26422]" />
                          </span>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
