import React from 'react';
import {
  Monitor,
  Smartphone,
  Code2,
  Route,
  Activity,
  Calendar,
  BarChart3,
  Clock,
  Compass,
  MapPin,
  Flame,
  Thermometer,
} from 'lucide-react';
import { SitePageId } from './CurvedHeroSection';
import { BrandWedgeIcon } from './BrandWedgeIcon';
import { SubPageCurvedHeader } from './SubPageCurvedHeader';
import { SoftwareShowcaseSection } from './SoftwareShowcaseSection';
import { HeroNotchParams } from '../utils/curveGeometry';
import { useSiteContent } from '../lib/content';
import { CONTENT_ICONS } from '../lib/icons';

export type SoftwareTabId = 'mon' | 'rep';

interface SoftwarePageProps {
  heroCurveConfig: Omit<HeroNotchParams, 'width' | 'height'>;
  showCadOverlay?: boolean;
  initialTab?: SoftwareTabId;
  onNavigatePage: (
    page: SitePageId,
    options?: { service?: string; model?: string; softwareTab?: string }
  ) => void;
  onOpenLoginModal: () => void;
}

const REPORTS_9 = [
  {
    title: 'گزارش پیمایش',
    icon: Route,
    badge: '',
  },
  {
    title: 'گزارش رویدادها',
    icon: Activity,
    badge: '',
  },
  {
    title: 'گزارش روزانه',
    icon: Calendar,
    badge: '',
  },
  {
    title: 'گزارش عملکرد مقایسه‌ای',
    icon: BarChart3,
    badge: 'ویژهٔ ناوگان سازمانی',
  },
  {
    title: 'گزارش توقف‌ها',
    icon: Clock,
    badge: '',
  },
  {
    title: 'گزارش سفرها',
    icon: Compass,
    badge: '',
  },
  {
    title: 'گزارش محدوده (Geofence)',
    icon: MapPin,
    badge: '',
  },
  {
    title: 'نقشه حرارتی تردد',
    icon: Flame,
    badge: 'ویژهٔ ناوگان سازمانی',
  },
  {
    title: 'گزارش دما و زنجیره سرد',
    icon: Thermometer,
    badge: 'نیازمند سنسور دما',
  },
];

export const SoftwarePage: React.FC<SoftwarePageProps> = ({
  heroCurveConfig,
  showCadOverlay = false,
  onNavigatePage,
  onOpenLoginModal,
}) => {
  const siteContent = useSiteContent();
  const cmsReports = siteContent?.software?.showcase?.reports;
  const reportsList = Array.isArray(cmsReports) && cmsReports.length > 0
    ? cmsReports.map((r: any, idx: number) =>
        typeof r === 'string'
          ? { title: r, icon: REPORTS_9[idx % REPORTS_9.length].icon, badge: '' }
          : {
              title: r.title || '',
              icon: CONTENT_ICONS[r.icon] || REPORTS_9[idx % REPORTS_9.length].icon,
              badge: r.badge || '',
            }
      )
    : REPORTS_9;
  const swHeader = (siteContent?.software?.header || {}) as Record<string, any>;
  const swTag = (swHeader.tag || '').trim();
  const swCustomTitle = (swHeader.title || '').trim();
  const isDefaultSwTitle = !swCustomTitle || swCustomTitle === 'سامانه مدیریت ناوگان MyFarzam';

  return (
    <div className="w-full space-y-12 pb-8" dir="rtl">
      {/* CHAPTER 1: Page Hero (#ch-page-hero in software.html) */}
      <SubPageCurvedHeader
        activePage="software"
        onNavigatePage={onNavigatePage}
        onOpenLoginModal={onOpenLoginModal}
        heroCurveConfig={heroCurveConfig}
        showCadOverlay={showCadOverlay}
        tag={
          swTag || (
            <span>
              پلتفرم نرم‌افزاری <bdi className="font-sans font-black tracking-tight text-[#FF7B3D]">MyFarzam</bdi>
            </span>
          )
        }
        title={
          isDefaultSwTitle ? (
            <>
              <span className="block font-black text-white">
                <span>سامانه مدیریت ناوگان</span>{' '}
                <bdi
                  dir="ltr"
                  className="font-sans font-black tracking-tight inline-block ds-text-orange-3d pl-1"
                >
                  MyFarzam
                </bdi>
                <span className="text-slate-400 font-normal select-none">؛</span>{' '}
              </span>
              <span className="block mt-1 sm:mt-1.5 font-normal text-slate-200/90 text-[0.84em] sm:text-[0.88em] tracking-normal">
                پایش زنده و گزارش‌های تحلیلی
              </span>
            </>
          ) : (
            <span className="block font-black text-white">{swCustomTitle}</span>
          )
        }
        secondaryCtaLabel="گزارش‌های تحلیلی"
        onSecondaryCta={() => {
          const el = document.getElementById('ch-reports');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      <div className="w-full max-w-[1380px] mx-auto px-4 sm:px-6 space-y-12">
        {/* CHAPTER 2: 3 Unified Software Access Channels (#ch-software in software.html) */}
        <section id="ch-software" className="space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full ds-recessed-well text-xs font-extrabold text-[#F26422] mb-2">
              <BrandWedgeIcon className="w-2.5 h-2.5" />
              <span>نرم‌افزار</span>
            </div>
            <h2 className="ds-text-embossed-light text-2xl sm:text-3xl font-extrabold text-[#0E1F2A]">
              نرم‌افزار یکپارچه پایش و مدیریت هوشمند ناوگان
            </h2>
          </div>

          <div className="ds-neumorphic-tray rounded-[28px] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                icon: Monitor,
                title: 'پنل تحت وب',
                desc: 'پایش آنلاین ناوگان بدون نیاز به نصب',
              },
              {
                icon: Smartphone,
                title: 'نسخه موبایل',
                desc: 'دسترسی سریع به موقعیت و هشدارها',
              },
              {
                icon: Code2,
                title: 'وب‌سرویس و API',
                desc: 'اتصال مستقیم به سامانه‌های سازمان',
              },
            ].map((item) => {
              const IconComp = item.icon;
              return (
                <div
                  key={item.title}
                  className="ds-neumorphic-card-static rounded-2xl p-5 flex items-center gap-4"
                >
                  <div className="w-12 h-12 rounded-2xl ds-recessed-well flex items-center justify-center text-[#F26422] shrink-0">
                    <IconComp className="w-6 h-6" />
                  </div>
                  <div>
                    <strong className="block text-sm sm:text-base font-extrabold text-[#0E1F2A]">
                      {item.title}
                    </strong>
                    <span className="block text-xs text-[#475B6B] font-medium mt-0.5">
                      {item.desc}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4-Step 3D Showcase: پلتفرم نرم‌افزاری MyFarzam */}
        <SoftwareShowcaseSection />

        {/* CHAPTER 3: 9 Analytical Reports (#ch-reports) */}
        <section id="ch-reports" className="space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full ds-recessed-well text-xs font-extrabold text-[#F26422] mb-2">
              <BrandWedgeIcon className="w-2.5 h-2.5" />
              <span>گزارش‌ها</span>
            </div>
            <h2 className="ds-text-embossed-light text-2xl sm:text-3xl font-extrabold text-[#0E1F2A]">
              گزارش‌های تحلیلی با خروجی Excel
            </h2>
          </div>

          {/* 4-Step Flow without numbers */}
          <ol className="ds-neumorphic-tray rounded-2xl p-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              'انتخاب خودرو یا گروه',
              'تعیین بازهٔ زمانی',
              'پردازش و تولید گزارش',
              'خروجی فایل Excel',
            ].map((step) => (
              <li
                key={step}
                className="ds-neumorphic-card-static rounded-xl py-2.5 px-3 text-center text-xs sm:text-[13px] font-extrabold text-[#0E1F2A]"
              >
                {step}
              </li>
            ))}
          </ol>

          {/* 9 Analytical Report Cards - Compact Title & Icon Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {reportsList.map((rep) => {
              const IconComp = rep.icon;
              return (
                <article
                  key={rep.title}
                  className="ds-neumorphic-card-static rounded-2xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl ds-recessed-well text-[#F26422] flex items-center justify-center shrink-0">
                      <IconComp className="w-4 h-4" />
                    </span>
                    <h3 className="text-xs sm:text-[13px] font-extrabold text-[#0E1F2A] truncate">
                      {rep.title}
                    </h3>
                  </div>
                  {rep.badge && (
                    <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-[#F26422]/10 text-[#F26422] text-[10.5px] font-extrabold">
                      {rep.badge}
                    </span>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
