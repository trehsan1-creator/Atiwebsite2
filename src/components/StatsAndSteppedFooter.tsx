import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Clock,
  Truck,
  CarFront,
  ArrowLeft,
  Send,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Phone,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import {
  generateSteppedFooterPath,
  generateInterlockingStatsPath,
  SteppedFooterParams,
} from '../utils/curveGeometry';
import { useSiteContent } from '../lib/content';

interface StatsAndSteppedFooterProps {
  footerCurveConfig: Omit<SteppedFooterParams, 'width' | 'height'>;
  showCadOverlay?: boolean;
  onOpenContactModal: () => void;
  onNavClick: (sectionId: string) => void;
  showStatsBanner?: boolean;
}

export const StatsAndSteppedFooter: React.FC<StatsAndSteppedFooterProps> = ({
  footerCurveConfig,
  showCadOverlay = false,
  onOpenContactModal,
  onNavClick,
  showStatsBanner = true,
}) => {
  const siteContent = useSiteContent();
  const statsBgImage = siteContent?.home?.stats?.image?.trim() || '/assets/aistudio/truck-logistics-operations-dusk_copy_a79541ad.webp';
  const statsCtaTitle = siteContent?.home?.stats?.ctaTitle?.trim();
  const statsCtaButton = siteContent?.home?.stats?.ctaButton?.trim();
  const footerCfg = (siteContent?.global?.footer || {}) as Record<string, any>;
  const footerEmail = siteContent?.global?.contact?.email?.trim() || 'support@atifarzam.ir';
  const footerTagline = (footerCfg.brandTagline || '').trim() || 'سامانه مدیریت ناوگان آتی‌فرزام (ردیاب خودرو)';
  const footerAddress = (footerCfg.address || '').trim() || 'دفتر مرکزی: مشهد، بلوار سیدرضی، سیدرضی ۳۴، پلاک ۲۷۲، واحد ۱';
  const footerPhone1 = typeof footerCfg.phone1 === 'string' ? footerCfg.phone1.trim() : '+98 915 109 1882';
  const footerPhone2 = typeof footerCfg.phone2 === 'string' ? footerCfg.phone2.trim() : '+98 915 005 0160';
  const footerPhones = [footerPhone1, footerPhone2].filter(Boolean);
  const footerAbout = (footerCfg.about || '').trim() || 'سامانه مدیریت ناوگان آتی‌فرزام (ردیاب خودرو)';
  const footerCopyright = (footerCfg.copyright || '').trim() || 'AtiFarzam Fleet Management System';
  const newsletterPlaceholder = (footerCfg.newsletterPlaceholder || '').trim() || 'ایمیل سازمانی خود را وارد کنید...';
  const newsletterSuccess = (footerCfg.newsletterSuccess || '').trim() || 'ایمیل شما با موفقیت ثبت شد.';
  const newsletterError = (footerCfg.newsletterError || '').trim() || 'لطفاً یک آدرس ایمیل معتبر وارد نمایید.';
  const newsletterFailed = (footerCfg.newsletterFailed || '').trim() || 'ثبت ایمیل انجام نشد. لطفاً دوباره تلاش کنید.';
  const footerNav = Array.isArray(siteContent?.global?.nav) && siteContent.global.nav.length > 0
    ? siteContent.global.nav.map((n: any) => ({ label: n.label, target: n.id }))
    : [
        { label: 'خانه', target: 'home' },
        { label: 'سخت‌افزار', target: 'hardware' },
        { label: 'نرم‌افزار', target: 'software' },
        { label: 'شرکت', target: 'company' },
        { label: 'تماس', target: 'contact' },
      ];

  const statsRef = useRef<HTMLDivElement | null>(null);
  const footerRef = useRef<HTMLDivElement | null>(null);
  const [statsSize, setStatsSize] = useState<{ width: number; height: number }>(() => {
    const w = typeof window !== 'undefined' ? Math.max(300, Math.min(1380, window.innerWidth) - (window.innerWidth >= 640 ? 48 : 32)) : 1340;
    return { width: w, height: 192 };
  });
  const [footerSize, setFooterSize] = useState<{ width: number; height: number }>(() => {
    const w = typeof window !== 'undefined' ? Math.max(300, Math.min(1380, window.innerWidth) - (window.innerWidth >= 640 ? 48 : 32)) : 1340;
    return { width: w, height: 168 };
  });

  const [email, setEmail] = useState('');
  const [emailStatus, setEmailStatus] = useState<'idle' | 'error' | 'failed' | 'success'>('idle');
  const [submittingEmail, setSubmittingEmail] = useState(false);

  useLayoutEffect(() => {
    const updateDimensions = () => {
      if (statsRef.current) {
        const sRect = statsRef.current.getBoundingClientRect();
        if (sRect.width > 0 && sRect.height > 0) {
          const w = Math.round(sRect.width);
          const h = Math.round(sRect.height);
          setStatsSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
        }
      }
      if (footerRef.current) {
        const fRect = footerRef.current.getBoundingClientRect();
        if (fRect.width > 0 && fRect.height > 0) {
          const w = Math.round(fRect.width);
          const h = Math.round(fRect.height);
          setFooterSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
        }
      }
    };

    updateDimensions();
    const observer = new ResizeObserver(updateDimensions);
    if (statsRef.current) observer.observe(statsRef.current);
    if (footerRef.current) observer.observe(footerRef.current);
    window.addEventListener('resize', updateDimensions);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateDimensions);
    };
  }, []);

  const isDesktop = footerSize.width >= 960;
  const effectiveStepDrop = isDesktop ? footerCurveConfig.stepDropHeight : 0;
  const effectiveLeftTabWidth = isDesktop
    ? Math.min(footerCurveConfig.leftTabWidth, Math.floor(footerSize.width * 0.34))
    : Math.floor(footerSize.width * 0.4);

  const statsSvgPath = generateInterlockingStatsPath({
    width: statsSize.width,
    height: statsSize.height,
    outerRadius: footerCurveConfig.outerRadius,
    leftTabWidth: effectiveLeftTabWidth,
    stepDropHeight: effectiveStepDrop,
    sCurveWidth: footerCurveConfig.sCurveWidth,
    tension: footerCurveConfig.tension,
  });

  const svgPath = generateSteppedFooterPath({
    width: footerSize.width,
    height: footerSize.height,
    outerRadius: footerCurveConfig.outerRadius,
    leftTabWidth: effectiveLeftTabWidth,
    stepDropHeight: effectiveStepDrop,
    sCurveWidth: footerCurveConfig.sCurveWidth,
    tension: footerCurveConfig.tension,
  });

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingEmail) return;
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailStatus('error');
      return;
    }
    setSubmittingEmail(true);
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'newsletter', email: trimmed }),
      });
      if (!response.ok) throw new Error('Request failed');
      setEmailStatus('success');
      setEmail('');
    } catch {
      setEmailStatus('failed');
    } finally {
      setSubmittingEmail(false);
    }
  };

  return (
    <div className="w-full max-w-[1380px] mx-auto px-4 sm:px-6 pt-8 pb-6 space-y-2.5">
      {/* 1. Dark KPI Stats Banner with Interlocking Bottom S-Curve & Highway Fleet Visual on the Right (Home page only) */}
      {showStatsBanner && (
        <section
          id="ch-stats-banner"
          ref={statsRef}
          aria-label="آمار و دستاوردهای آتی فرزام ایرانیان"
          className="relative w-full text-white overflow-visible"
          style={{ minHeight: '155px' }}
        >
        {/* Clipped Interlocking SVG Surface + Highway Truck Visual */}
        <svg
          width={statsSize.width}
          height={statsSize.height}
          viewBox={`0 0 ${statsSize.width} ${statsSize.height}`}
          className="absolute inset-0 w-full h-full pointer-events-none drop-shadow-[0_18px_38px_rgba(10,22,30,0.32)]"
        >
          <defs>
            <clipPath id="statsInterlockClip">
              <path d={statsSvgPath} />
            </clipPath>
            <linearGradient id="statsBgGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0B1923" />
              <stop offset="50%" stopColor="#0E1F2B" />
              <stop offset="100%" stopColor="#0E1F2B" />
            </linearGradient>
            <linearGradient id="highwayFade" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0E1F2B" stopOpacity="1" />
              <stop offset="14%" stopColor="#0E1F2B" stopOpacity="0.95" />
              <stop offset="38%" stopColor="#0E1F2B" stopOpacity="0.75" />
              <stop offset="66%" stopColor="#102333" stopOpacity="0.38" />
              <stop offset="86%" stopColor="#0E1F2B" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#0E1F2B" stopOpacity="0.06" />
            </linearGradient>
          </defs>

          <g clipPath="url(#statsInterlockClip)">
            <rect width={statsSize.width} height={statsSize.height} fill="url(#statsBgGrad)" />

            {/* Subtle Official World Map SVG Watermark across the Dark KPI Banner */}
            <image
              href="/assets/aistudio/world_map_shadow.svg"
              x="0"
              y="-60"
              width={statsSize.width * 0.72}
              height={statsSize.height * 1.8}
              preserveAspectRatio="xMidYMid slice"
              opacity="0.22"
            />

            {/* Rightmost Commercial Fleet Truck Dusk Photo + Seamless Left-to-Right Navy Gradient */}
            {(() => {
              // Natural aspect ratio of 14340 x 4978 = ~2.88067
              const truckAspect = 14340 / 4978;
              const truckVisualHeight = statsSize.height;
              const truckVisualWidth = Math.round(truckVisualHeight * truckAspect);
              const truckPosX = Math.max(0, statsSize.width - truckVisualWidth);

              return (
                <g transform={`translate(${truckPosX}, 0)`}>
                  <image
                    href={statsBgImage}
                    x="0"
                    y="0"
                    width={truckVisualWidth}
                    height={truckVisualHeight}
                    preserveAspectRatio="xMaxYMid meet"
                  />
                  {/* Smooth Navy Gradient from Left to Right over the Truck Image */}
                  <rect width={truckVisualWidth} height={truckVisualHeight} fill="url(#highwayFade)" />
                </g>
              );
            })()}
          </g>

          {/* Outer Stroke */}
          <path
            d={statsSvgPath}
            fill="none"
            stroke={showCadOverlay ? '#38BDF8' : 'rgba(255,255,255,0.08)'}
            strokeWidth={showCadOverlay ? '2' : '1'}
          />
        </svg>

        {/* Stats Content Grid (12 Columns: 2 Right Spacer over Truck | 3x Recessed KPI Bays with Protruding Icons | 4 Left CTA Block) */}
        <div
          className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 items-center pt-5 sm:pt-6 px-4 sm:px-8 gap-3 sm:gap-4"
          style={{
            paddingBottom: isDesktop ? `${effectiveStepDrop + 14}px` : '18px',
          }}
          dir="rtl"
        >
          {/* Rightmost 2 Columns in RTL: Dedicated visual window for the Highway Truck */}
          <div className="hidden lg:block lg:col-span-2" aria-hidden="true" />

          {/* KPI Dials Cluster (6 Columns on Desktop / Compact Centered Row on Mobile): Circular & Readable */}
          <div className="col-span-1 sm:col-span-2 lg:col-span-6 flex items-center justify-center gap-2.5 sm:gap-3.5 lg:gap-4 my-1 lg:my-0 min-w-0">
            {/* KPI 1: ۹۹.۹٪ پایداری ارتباط و ثبت نقطه */}
            <div className="relative ds-dark-recessed-well rounded-full aspect-square w-[96px] h-[96px] sm:w-[106px] sm:h-[106px] lg:w-[114px] lg:h-[114px] border border-white/12 flex flex-col items-center justify-center text-center group hover:border-white/25 hover:shadow-[0_0_16px_rgba(56,189,248,0.2)] transition-all duration-300 shrink-0 px-1">
              <div className="absolute -top-2 sm:-top-2.5 left-1/2 -translate-x-1/2 w-5.5 h-5.5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-b from-[#1E3B4F] to-[#102333] border border-white/20 shadow-[0_4px_10px_rgba(0,0,0,0.5)] flex items-center justify-center text-[#38BDF8] group-hover:-translate-y-0.5 transition-transform">
                <Clock className="w-3 h-3" />
              </div>
              <div className="ds-kpi-number-3d text-[13px] sm:text-[15px] lg:text-[16px] font-extrabold tracking-tight tabular-nums pt-1 leading-none">
                ۹۹.۹٪
              </div>
              <div className="text-[10px] sm:text-[11px] font-medium text-slate-200 mt-1.5 leading-[1.28] text-center max-w-[82px] sm:max-w-[94px]">
                <span className="block">پایداری ارتباط</span>
                <span className="block text-slate-300 text-[9.5px] sm:text-[10px]">و ثبت نقطه</span>
              </div>
            </div>

            {/* KPI 2: ۹ گزارش تحلیلی با خروجی Excel */}
            <div className="relative ds-dark-recessed-well rounded-full aspect-square w-[96px] h-[96px] sm:w-[106px] sm:h-[106px] lg:w-[114px] lg:h-[114px] border border-white/12 flex flex-col items-center justify-center text-center group hover:border-white/25 hover:shadow-[0_0_16px_rgba(242,100,34,0.25)] transition-all duration-300 shrink-0 px-1">
              <div className="absolute -top-2 sm:-top-2.5 left-1/2 -translate-x-1/2 w-5.5 h-5.5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-b from-[#FF7B3D] to-[#F26422] border border-white/30 shadow-[0_4px_10px_rgba(242,100,34,0.45)] flex items-center justify-center text-white group-hover:-translate-y-0.5 transition-transform">
                <Truck className="w-3 h-3" />
              </div>
              <div className="ds-kpi-number-3d text-[13px] sm:text-[15px] lg:text-[16px] font-extrabold tracking-tight tabular-nums pt-1 leading-none">
                ۹ گزارش
              </div>
              <div className="text-[10px] sm:text-[11px] font-medium text-slate-200 mt-1.5 leading-[1.28] text-center max-w-[82px] sm:max-w-[94px]">
                <span className="block">تحلیلی با</span>
                <span className="block text-slate-300 text-[9.5px] sm:text-[10px]">خروجی Excel</span>
              </div>
            </div>

            {/* KPI 3: API اتصال دوطرفه به ERP سازمان */}
            <div className="relative ds-dark-recessed-well rounded-full aspect-square w-[96px] h-[96px] sm:w-[106px] sm:h-[106px] lg:w-[114px] lg:h-[114px] border border-white/12 flex flex-col items-center justify-center text-center group hover:border-white/25 hover:shadow-[0_0_16px_rgba(56,189,248,0.2)] transition-all duration-300 shrink-0 px-1">
              <div className="absolute -top-2 sm:-top-2.5 left-1/2 -translate-x-1/2 w-5.5 h-5.5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-b from-[#1E3B4F] to-[#102333] border border-white/20 shadow-[0_4px_10px_rgba(0,0,0,0.5)] flex items-center justify-center text-[#38BDF8] group-hover:-translate-y-0.5 transition-transform">
                <CarFront className="w-3 h-3" />
              </div>
              <div className="ds-kpi-number-3d text-[11.5px] sm:text-[13px] lg:text-[13.5px] font-extrabold tracking-tight tabular-nums pt-1 leading-none" dir="ltr">
                &lt; 2m / API
              </div>
              <div className="text-[10px] sm:text-[11px] font-medium text-slate-200 mt-1.5 leading-[1.28] text-center max-w-[82px] sm:max-w-[94px]">
                <span className="block">دقت موقعیت</span>
                <span className="block text-slate-300 text-[9.5px] sm:text-[10px]">و اتصال ERP</span>
              </div>
            </div>
          </div>

          {/* Leftmost Block (4 cols): CTA Copy & 3D Protruding White Pill Button from Reference */}
          <div className="lg:col-span-4 flex flex-col items-center text-center px-2 min-w-0 w-full">
            <h3 className="text-white text-xs sm:text-[15px] sm:leading-snug font-extrabold mb-2.5 max-w-[320px] w-full break-words">
              {statsCtaTitle ? (
                statsCtaTitle
              ) : (
                <>
                  آمادهٔ تجهیز ناوگان یا مشاهدهٔ دموی زندهٔ{' '}
                  <bdi dir="ltr" className="inline-block">MyFarzam</bdi>{' '}
                  هستید؟
                </>
              )}
            </h3>
            <button
              type="button"
              onClick={() => onNavClick('contact')}
              className="group inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-b from-white to-[#E8EFF7] hover:to-white text-[#0E1F2A] font-extrabold text-[11px] sm:text-xs pl-2.5 pr-4 py-1.5 shadow-[0_8px_16px_rgba(0,0,0,0.3),0_1.5px_0_#94A3B8] hover:-translate-y-0.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="group-hover:text-[#F26422] transition-colors">{statsCtaButton || 'هماهنگی دموی آنلاین و استعلام قیمت'}</span>
              <span className="w-5 h-5 rounded-full ds-recessed-well flex items-center justify-center text-[#0E1F2A] group-hover:bg-[#F26422] group-hover:text-white transition-all duration-200">
                <ArrowLeft className="w-3 h-3" />
              </span>
            </button>
          </div>
        </div>
      </section>
      )}

      {/* 2. Stepped S-Curve Footer Container */}
      <footer
        ref={footerRef}
        className="relative w-full text-white overflow-visible"
        style={{ minHeight: '164px' }}
      >
        {/* Dynamic Pixel-Exact SVG Background with Left Elevated Tab & Smooth S-Curve */}
        <svg
          width={footerSize.width}
          height={footerSize.height}
          viewBox={`0 0 ${footerSize.width} ${footerSize.height}`}
          className="absolute inset-0 w-full h-full pointer-events-none drop-shadow-[0_18px_35px_rgba(10,22,30,0.3)]"
        >
          <defs>
            <linearGradient id="footerPetrolGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#122532" />
              <stop offset="50%" stopColor="#0C1B24" />
              <stop offset="100%" stopColor="#08131A" />
            </linearGradient>
          </defs>
          <path
            d={svgPath}
            fill="url(#footerPetrolGrad)"
            stroke={showCadOverlay ? '#F26422' : 'rgba(255,255,255,0.07)'}
            strokeWidth={showCadOverlay ? '2' : '1'}
          />

          {/* CAD Engineering Overlay showing S-Curve Inflection & Step Drop */}
          {showCadOverlay && isDesktop && (
            <g>
              <line
                x1={footerCurveConfig.leftTabWidth}
                y1={0}
                x2={footerCurveConfig.leftTabWidth + footerCurveConfig.sCurveWidth}
                y2={effectiveStepDrop}
                stroke="#38BDF8"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <circle
                cx={footerCurveConfig.leftTabWidth}
                cy={0}
                r="4"
                fill="#F26422"
              />
              <circle
                cx={footerCurveConfig.leftTabWidth + footerCurveConfig.sCurveWidth}
                cy={effectiveStepDrop}
                r="4"
                fill="#38BDF8"
              />
            </g>
          )}
        </svg>

        {showCadOverlay && (
          <div className="absolute -top-6 left-8 z-30 px-2.5 py-0.5 rounded bg-[#0E1F2A] border border-[#F26422] text-[11px] font-mono text-[#F26422] shadow">
            S-CURVE FOOTER: TabW={footerCurveConfig.leftTabWidth}px · Drop={effectiveStepDrop}px · Span={footerCurveConfig.sCurveWidth}px
          </div>
        )}

        {/* Footer Content Layer */}
        <div
          className="relative z-10 px-6 sm:px-10 pb-4 flex flex-col justify-between"
          style={{
            paddingTop: isDesktop ? `${effectiveStepDrop + 18}px` : '24px',
            minHeight: '164px',
          }}
        >
          {/* Main Footer Row: Right (Newsletter & Email) | Center (5 Exact Reference Nav Links) | Left (Elevated Brand Lockup) */}
          <div
            className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6"
            dir="rtl"
          >
            {/* Right Zone in RTL (5 cols): Recessed Newsletter Trench + Official Support Email */}
            <div className="lg:col-span-5 flex flex-col sm:flex-row items-center gap-4">
              <form
                onSubmit={handleNewsletterSubmit}
                className="relative flex items-center w-full sm:w-[255px] rounded-full ds-dark-recessed-well p-1 focus-within:border-[#F26422]"
                noValidate
              >
                <button
                  type="submit"
                  disabled={submittingEmail}
                  aria-label="ثبت ایمیل"
                  className="w-8 h-8 rounded-full ds-protruding-pill text-white flex items-center justify-center shrink-0 transition-transform hover:scale-105 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailStatus !== 'idle') setEmailStatus('idle');
                  }}
                  placeholder={newsletterPlaceholder}
                  aria-label="ایمیل خود را وارد کنید"
                  className="w-full bg-transparent text-xs text-white placeholder:text-slate-400 px-3 py-1.5 focus:outline-none text-right"
                />
              </form>

              <a
                href={`mailto:${footerEmail}`}
                dir="ltr"
                className="px-3.5 py-2 rounded-xl ds-dark-recessed-well hover:border-[#F26422]/60 text-slate-200 hover:text-white text-xs font-mono font-bold transition-all"
              >
                {footerEmail}
              </a>
            </div>

            {/* Center Zone in RTL (4 cols): Exact 5 Reference Pages */}
            <nav
              aria-label="لینک‌های فوتر"
              className="lg:col-span-4 flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-slate-300"
            >
              {footerNav.map((item: { label: string; target: string }, idx: number, arr: { label: string; target: string }[]) => (
                <React.Fragment key={`${item.target}-${idx}`}>
                  <button
                    type="button"
                    onClick={() => onNavClick(item.target)}
                    className="hover:text-[#FF7B3D] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {item.label}
                  </button>
                  {idx < arr.length - 1 && (
                    <span aria-hidden="true" className="text-slate-600">
                      |
                    </span>
                  )}
                </React.Fragment>
              ))}
            </nav>

            {/* Left Zone in RTL (3 cols): Elevated Brand Lockup inside the Taller Left Tab */}
            <div
              className="lg:col-span-3 flex items-center justify-center lg:justify-end gap-3"
              style={{
                marginTop: isDesktop ? `-${Math.round(effectiveStepDrop * 0.55)}px` : '0px',
              }}
            >
              <span className="text-[11px] text-slate-300/90 font-medium hidden xl:inline-block whitespace-nowrap">
                {footerTagline}
              </span>
              <BrandLogo variant="light" size="sm" />
            </div>
          </div>

          {/* Feedback message if newsletter form was submitted */}
          {emailStatus !== 'idle' && (
            <div className="mt-2 flex items-center justify-start gap-1.5 text-[11px]" dir="rtl">
              {emailStatus === 'success' ? (
                <span className="text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {newsletterSuccess}
                </span>
              ) : (
                <span className="text-amber-400 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {emailStatus === 'failed' ? newsletterFailed : newsletterError}
                </span>
              )}
            </div>
          )}

          {/* Bottom Legal / Copyright & Head Office Address Row */}
          <div
            className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400"
            dir="rtl"
          >
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-slate-200 font-medium">
                <MapPin className="w-3.5 h-3.5 text-[#F26422] shrink-0" />
                <span>{footerAddress}</span>
              </span>
              {footerPhones.length > 0 && (
                <>
                  <span className="hidden md:inline text-slate-600" aria-hidden="true">|</span>
                  <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-200 font-medium">
                    {footerPhones.map((num) => (
                      <a
                        key={num}
                        href={`tel:${num.replace(/\s+/g, '')}`}
                        dir="ltr"
                        className="inline-flex items-center gap-1.5 font-mono text-[11px] hover:text-[#FF7B3D] transition-colors whitespace-nowrap"
                      >
                        <Phone className="w-3.5 h-3.5 text-[#F26422] shrink-0" />
                        <span>{num}</span>
                      </a>
                    ))}
                  </span>
                </>
              )}
              <span className="hidden md:inline text-slate-600" aria-hidden="true">|</span>
              <span>{footerAbout}</span>
            </div>
            <span dir="ltr" className="font-mono text-slate-400/90">
              {footerCopyright}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

