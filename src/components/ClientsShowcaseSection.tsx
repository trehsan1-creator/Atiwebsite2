import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'motion/react';
import { BrandWedgeIcon } from './BrandWedgeIcon';

const ARROW_WEDGE_PATH =
  'M 20 0 L 31 1 L 37 2 L 42 3 L 50 5 L 54 6 L 62 9 L 67 11 L 81 18 L 86 21 L 89 23 L 92 25 L 96 28 L 100 31 L 108 38 L 112 42 L 119 50 L 122 54 L 125 58 L 127 61 L 129 64 L 132 69 L 135 75 L 140 85 L 143 93 L 144 96 L 147 107 L 148 112 L 149 119 L 150 129 L 150 140 L 149 142 L 148 144 L 145 147 L 143 148 L 141 149 L 10 149 L 8 148 L 6 147 L 3 144 L 2 142 L 1 140 L 1 9 L 2 6 L 6 2 L 8 1 L 10 0 Z';

const ClientArrowWedge: React.FC<{ direction: 'left' | 'right' }> = ({ direction }) => (
  <svg
    width="16"
    height="16"
    viewBox="-8 -8 216 216"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    className="transition-transform duration-150 group-active:scale-90"
    aria-hidden="true"
  >
    <path
      d={ARROW_WEDGE_PATH}
      transform={
        direction === 'left'
          ? 'translate(100, 100) rotate(45) translate(-75, -75)'
          : 'translate(100, 100) scale(-1, 1) rotate(45) translate(-75, -75)'
      }
    />
  </svg>
);
import { useSiteContent } from '../lib/content';

export interface ClientPartnerItem {
  id: string;
  name: string;
  logoSrc: string;
}

// 7 official partner logos provided by user
export const CLIENT_PARTNERS: ClientPartnerItem[] = [
  {
    id: 'sherkat-gaz',
    name: 'شرکت گاز',
    logoSrc: '/assets/partners/sherkat-gaz.svg',
  },
  {
    id: 'rahdari',
    name: 'راهداری',
    logoSrc: '/assets/partners/rahdari.svg',
  },
  {
    id: 'seda-sima',
    name: 'صدا و سیما',
    logoSrc: '/assets/partners/seda-sima.svg',
  },
  {
    id: 'abfa-ostan',
    name: 'آب و فاضلاب استان',
    logoSrc: '/assets/partners/abfa-ostan.svg',
  },
  {
    id: 'ab-mantaqei',
    name: 'آب منطقه‌ای',
    logoSrc: '/assets/partners/ab-mantaqei.svg',
  },
  {
    id: 'chasb-samed',
    name: 'چسب سامد مشهد',
    logoSrc: '/assets/partners/chasb-samed.svg',
  },
  {
    id: 'mofid-darou',
    name: 'مفید دارو',
    logoSrc: '/assets/partners/mofid-darou.svg',
  },
];

// Cloned extended list (5 sets = 35 items) to enable infinite sliding without jump glitches
const REPEAT_SETS = 5;
const EXTENDED_PARTNERS = Array.from({ length: REPEAT_SETS }, () => CLIENT_PARTNERS).flat();
const TOTAL_SINGLE = CLIENT_PARTNERS.length; // 7
const MID_BASE_INDEX = TOTAL_SINGLE * 2; // 14

const getInitialItemWidth = () => {
  if (typeof window === 'undefined') return 215;
  if (window.innerWidth < 480) return 110;
  if (window.innerWidth < 640) return 130;
  if (window.innerWidth < 1024) return 180;
  return 215;
};

export const ClientsShowcaseSection: React.FC = () => {
  const siteContent = useSiteContent();
  const cmsClients = siteContent?.clients;
  const partners: ClientPartnerItem[] = useMemo(() => {
    const raw = cmsClients?.items;
    if (Array.isArray(raw) && raw.length > 0) {
      return raw
        .filter((it) => it && typeof it.name === 'string' && it.name.trim())
        .map((it, idx) => ({
          id: it.id || `partner-${idx}`,
          name: it.name,
          logoSrc: it.logoSrc || '',
        }));
    }
    return CLIENT_PARTNERS;
  }, [cmsClients?.items]);

  const totalSingle = Math.max(partners.length, 1);
  const repeatSets = totalSingle <= 3 ? 9 : 5;
  const extendedPartners = useMemo(
    () => Array.from({ length: repeatSets }, () => partners).flat(),
    [partners, repeatSets]
  );
  const midBaseIndex = totalSingle * Math.floor(repeatSets / 2);

  const [virtualIndex, setVirtualIndex] = useState<number>(midBaseIndex + (totalSingle > 1 ? 1 : 0));
  const [isInstant, setIsInstant] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [itemWidth, setItemWidth] = useState<number>(getInitialItemWidth);

  const isMobile = itemWidth <= 130;

  // Reset center cleanly if the partner count changes in Admin
  useEffect(() => {
    setVirtualIndex(midBaseIndex + (totalSingle > 1 ? 1 : 0));
  }, [midBaseIndex, totalSingle]);

  // Responsive slot width calculation
  useEffect(() => {
    const handleResize = () => {
      setItemWidth(getInitialItemWidth());
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const stepSlide = useCallback(
    (delta: 1 | -1) => {
      if (totalSingle <= 1) return;
      setVirtualIndex((prev) => {
        const next = prev + delta;
        if (next >= midBaseIndex + totalSingle * 2) {
          setTimeout(() => {
            setIsInstant(true);
            setVirtualIndex((curr) => curr - totalSingle);
            setTimeout(() => setIsInstant(false), 60);
          }, 800);
        } else if (next <= midBaseIndex - totalSingle) {
          setTimeout(() => {
            setIsInstant(true);
            setVirtualIndex((curr) => curr + totalSingle);
            setTimeout(() => setIsInstant(false), 60);
          }, 800);
        }
        return next;
      });
    },
    [midBaseIndex, totalSingle]
  );

  // Auto-play timer: Smoothly slides every 2 seconds, pauses on hover
  useEffect(() => {
    if (isPaused || totalSingle <= 1) return;

    const interval = setInterval(() => {
      stepSlide(1);
    }, 2000);

    return () => clearInterval(interval);
  }, [isPaused, totalSingle, stepSlide]);

  const sectionKicker = cmsClients?.kicker || 'مشتریان و سازمان‌های همکار';
  const sectionTitle = cmsClients?.title || 'همراهان آتی‌فرزام';

  // Silky-smooth sliding transition (Apple-grade cubic-bezier decelerating glide)
  const transitionConfig = isInstant
    ? { duration: 0 }
    : {
        duration: 0.75,
        ease: [0.25, 1, 0.5, 1] as [number, number, number, number],
      };

  return (
    <section
      aria-label="بخش مشتریان و شرکای تجاری"
      className="relative w-full max-w-[1380px] mx-auto px-2 sm:px-6 py-10 sm:py-16 overflow-hidden select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* 1. Header with Badge & Slogan (Debossed / Letterpress) */}
      <div className="text-center max-w-3xl mx-auto space-y-3 mb-10 sm:mb-14 relative z-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full ds-recessed-well text-xs font-extrabold text-[#F26422] shadow-[inset_0_1px_2px_rgba(16,35,51,0.08)]">
          <BrandWedgeIcon className="w-2.5 h-2.5" />
          <span>{sectionKicker}</span>
        </div>

        <h2 className="ds-text-debossed text-2xl sm:text-3xl lg:text-[34px] font-black tracking-tight leading-snug">
          {sectionTitle}
        </h2>
      </div>

      {/* 2. Bare Sliding Carousel Track (Directly over main page backdrop) */}
      <div className="relative w-full py-6 sm:py-10">
        {/* Minimal Outward Wedge Controls (matching Hero slider arrows) */}
        {totalSingle > 1 && (
          <>
            <button
              type="button"
              onClick={() => stepSlide(-1)}
              aria-label="مشتری قبلی"
              className="group absolute right-1 sm:right-2 top-1/2 -translate-y-1/2 z-40 h-12 w-10 bg-transparent text-[#102333]/70 hover:text-[#F26422] flex items-center justify-center transition-colors duration-200 cursor-pointer focus:outline-none"
            >
              <ClientArrowWedge direction="right" />
            </button>
            <button
              type="button"
              onClick={() => stepSlide(1)}
              aria-label="مشتری بعدی"
              className="group absolute left-1 sm:left-2 top-1/2 -translate-y-1/2 z-40 h-12 w-10 bg-transparent text-[#102333]/70 hover:text-[#F26422] flex items-center justify-center transition-colors duration-200 cursor-pointer focus:outline-none"
            >
              <ClientArrowWedge direction="left" />
            </button>
          </>
        )}

        {/* 3. True Sliding Carousel Track with Continuous Horizontal Motion */}
        <div
          className="relative z-10 w-full overflow-hidden py-4 flex items-center justify-center h-[180px] sm:h-[210px]"
          style={{
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
            maskImage:
              'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
          }}
        >
          {extendedPartners.map((item, idx) => {
            const diff = idx - virtualIndex;
            // Only render items within visible viewport distance (-4 to +4) for peak 60fps performance
            if (Math.abs(diff) > 4) return null;

            const isCenter = diff === 0;
            const isAdjacent = Math.abs(diff) === 1;
            const isOuter = Math.abs(diff) === 2;

            return (
              <motion.div
                key={`partner-slot-${idx}`}
                initial={false}
                onClick={() => setVirtualIndex(idx)}
                animate={{
                  x: diff * itemWidth,
                  scale: isCenter
                    ? isMobile
                      ? 1.18
                      : 1.35
                    : isAdjacent
                    ? isMobile
                      ? 0.82
                      : 0.95
                    : isOuter
                    ? 0.70
                    : 0.65,
                  opacity: isCenter ? 1 : isAdjacent ? (isMobile ? 0.65 : 0.48) : isOuter ? 0.20 : 0,
                  filter: isCenter
                    ? 'grayscale(0%) contrast(100%)'
                    : 'grayscale(100%) contrast(75%)',
                  y: isCenter ? -6 : 0,
                }}
                transition={transitionConfig}
                className={`absolute top-1/2 -translate-y-1/2 flex flex-col items-center justify-center cursor-pointer select-none ${
                  isCenter ? 'z-30' : isAdjacent ? 'z-20' : 'z-10'
                }`}
                style={{
                  left: '50%',
                  marginLeft: `-${itemWidth / 2}px`,
                  width: `${itemWidth}px`,
                }}
              >
                {/* Clean Bare SVG Logo */}
                <div
                  className={`w-16 h-16 sm:w-24 sm:h-24 flex items-center justify-center transition-all ${
                    isCenter
                      ? 'filter drop-shadow-[0_10px_22px_rgba(14,31,42,0.14)]'
                      : 'hover:opacity-85'
                  }`}
                >
                  <img
                    src={item.logoSrc}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain pointer-events-none select-none"
                  />
                </div>

                {/* Company Name */}
                <span
                  className={`mt-2 text-center font-black transition-all select-none whitespace-nowrap ${
                    isCenter
                      ? 'text-xs sm:text-base text-[#0E1F2A] tracking-tight font-extrabold'
                      : 'text-[11px] sm:text-xs text-[#526574] font-bold'
                  }`}
                >
                  {item.name}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
