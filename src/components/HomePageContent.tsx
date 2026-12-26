import React from 'react';
import {
  Cpu,
  Monitor,
  Code2,
  ArrowLeft,
} from 'lucide-react';
import { SitePageId } from './CurvedHeroSection';
import { BrandWedgeIcon } from './BrandWedgeIcon';
import { useSiteContent, getTextStyleCss, useIsMobile } from '../lib/content';
import { CONTENT_ICONS } from '../lib/icons';

interface HomePageContentProps {
  onNavigatePage: (
    page: SitePageId,
    options?: { service?: string; model?: string; softwareTab?: string }
  ) => void;
  showCadOverlay?: boolean;
}

const DEFAULT_PILLARS = [
  {
    id: 'hardware',
    icon: 'Cpu',
    theme: 'light',
    title: 'سخت‌افزار و سنسورها',
    description: 'انواع ردیاب‌های ناوگان سبک و سنگین همراه با سنسورهای دما، سوخت و سوئیچ.',
    chips: [] as string[],
  },
  {
    id: 'myfarzam',
    icon: 'Monitor',
    theme: 'dark',
    title: 'سامانه MyFarzam',
    description: 'نقشهٔ زنده، پایش محدوده‌ها، داشبورد مدیریتی و گزارش‌های تحلیلی ناوگان.',
    chips: [] as string[],
  },
  {
    id: 'development',
    icon: 'Code2',
    theme: 'light',
    title: 'توسعه اختصاصی و API',
    description: 'سفارشی‌سازی نرم‌افزار سازمانی و اتصال مستقیم و دوطرفه به سامانه‌های ERP.',
    chips: ['API', 'ERP'],
  },
];

export const HomePageContent: React.FC<HomePageContentProps> = ({
  onNavigatePage,
  showCadOverlay: _showCadOverlay = false,
}) => {
  const siteContent = useSiteContent();
  const isMobile = useIsMobile();
  const pillarsCfg = (siteContent?.home?.pillars || {}) as Record<string, any>;
  const kicker = (pillarsCfg.kicker || '').trim() || 'سه ضلع راهکار یکپارچه';
  const title = (pillarsCfg.title || '').trim() || 'بسته به نیاز سازمان خود، از کجا شروع می‌کنید؟';
  const items = Array.isArray(pillarsCfg.items) && pillarsCfg.items.length > 0 ? pillarsCfg.items : DEFAULT_PILLARS;

  return (
    <div className="w-full max-w-[1380px] mx-auto px-4 sm:px-6 space-y-12 py-8" dir="rtl">
      {/* SECTION 01: سه ضلع راهکار یکپارچه (#solutions from reference index.html) */}
      <section id="solutions" className="relative">
        <div className="mb-7">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full ds-recessed-well text-xs font-extrabold text-[#F26422] mb-2.5">
            <BrandWedgeIcon className="w-2.5 h-2.5" />
            <span style={getTextStyleCss(pillarsCfg.kickerStyle, isMobile)}>{kicker}</span>
          </div>
          <h2
            className="ds-text-embossed-light text-lg sm:text-2xl lg:text-3xl font-extrabold text-[#0E1F2A]"
            style={getTextStyleCss(pillarsCfg.titleStyle, isMobile)}
          >
            {title}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {items.map((item: any, idx: number) => {
            const isDark = item.theme === 'dark';
            const targetPage: SitePageId | null =
              item.id === 'hardware' ? 'hardware' : item.id === 'myfarzam' ? 'software' : null;
            const IconComp = CONTENT_ICONS[item.icon] || (idx === 0 ? Cpu : idx === 1 ? Monitor : Code2);
            const chips = Array.isArray(item.chips) ? item.chips.filter(Boolean) : [];
            const ctaLabel = item.id === 'hardware' ? 'مشاهده سخت‌افزارها' : item.id === 'myfarzam' ? 'مشاهده نرم‌افزار' : '';
            const clickableProps = targetPage
              ? {
                  role: 'button' as const,
                  tabIndex: 0,
                  onClick: () => onNavigatePage(targetPage),
                  onKeyDown: (e: React.KeyboardEvent) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onNavigatePage(targetPage);
                    }
                  },
                }
              : {};

            return (
              <article
                key={item.id || idx}
                {...clickableProps}
                className={`relative flex flex-col p-6 sm:p-7 rounded-[26px] transition-all duration-300 group hover:-translate-y-1 ${
                  isDark
                    ? 'text-white bg-gradient-to-br from-[#1B384A] via-[#102333] to-[#09151E] border border-white/15 hover:border-[#38BDF8]/50 shadow-[0_20px_40px_rgba(10,22,30,0.25)] focus-visible:ring-[#38BDF8]'
                    : 'bg-[#F7F9FC] border-2 border-white hover:border-[#F26422]/40 shadow-[0_14px_30px_rgba(14,31,42,0.07)] focus-visible:ring-[#F26422]'
                } ${targetPage ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-2' : ''}`}
              >
                <div className="relative z-10 flex flex-col h-full">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${
                      isDark
                        ? 'ds-dark-recessed-well text-[#38BDF8] border border-white/10'
                        : `ds-recessed-well ${idx === 2 ? 'text-[#1E88A8]' : 'text-[#F26422]'}`
                    }`}
                  >
                    <IconComp className="w-6 h-6" />
                  </div>
                  <h3
                    className={`text-base sm:text-lg font-extrabold mb-2 ${isDark ? 'ds-text-sculpted-dark' : 'text-[#0E1F2A]'}`}
                    style={getTextStyleCss(item.titleStyle, isMobile)}
                  >
                    {item.title}
                  </h3>
                  <p
                    className={`text-[12px] sm:text-[13px] font-medium leading-6 mb-4 ${isDark ? 'text-slate-300' : 'text-[#475B6B]'}`}
                    style={getTextStyleCss(item.descriptionStyle, isMobile)}
                  >
                    {item.description}
                  </p>
                  {chips.length > 0 ? (
                    <div
                      dir="ltr"
                      className="inline-flex items-center gap-2 px-3 py-1 rounded-xl ds-recessed-well text-xs font-mono font-extrabold text-[#0E1F2A] w-fit"
                    >
                      {chips.map((chip: string, cIdx: number) => (
                        <React.Fragment key={chip}>
                          <span>{chip}</span>
                          {cIdx < chips.length - 1 && <span className="text-[#F26422]">↔</span>}
                        </React.Fragment>
                      ))}
                    </div>
                  ) : ctaLabel ? (
                    <span className={`mt-auto inline-flex items-center gap-1.5 text-xs font-extrabold ${isDark ? 'text-[#38BDF8]' : 'text-[#F26422]'}`}>
                      <span>{ctaLabel}</span>
                      <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
                    </span>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
