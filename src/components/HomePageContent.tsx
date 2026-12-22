import React from 'react';
import {
  Cpu,
  Monitor,
  Code2,
  ArrowLeft,
} from 'lucide-react';
import { SitePageId } from './CurvedHeroSection';
import { BrandWedgeIcon } from './BrandWedgeIcon';

interface HomePageContentProps {
  onNavigatePage: (
    page: SitePageId,
    options?: { service?: string; model?: string; softwareTab?: string }
  ) => void;
  showCadOverlay?: boolean;
}

export const HomePageContent: React.FC<HomePageContentProps> = ({
  onNavigatePage,
  showCadOverlay = false,
}) => {
  return (
    <div className="w-full max-w-[1380px] mx-auto px-4 sm:px-6 space-y-12 py-8" dir="rtl">
      {/* SECTION 01: سه ضلع راهکار یکپارچه (#solutions from reference index.html) */}
      <section id="solutions" className="relative">
        <div className="mb-7">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full ds-recessed-well text-xs font-extrabold text-[#F26422] mb-2.5">
            <BrandWedgeIcon className="w-2.5 h-2.5" />
            <span>سه ضلع راهکار یکپارچه</span>
          </div>
          <h2 className="ds-text-embossed-light text-lg sm:text-2xl lg:text-3xl font-extrabold text-[#0E1F2A]">
            بسته به نیاز سازمان خود، از کجا شروع می‌کنید؟
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Pillar 01: HARDWARE */}
          <article
            role="button"
            tabIndex={0}
            onClick={() => onNavigatePage('hardware')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onNavigatePage('hardware');
              }
            }}
            className="relative flex flex-col p-6 sm:p-7 rounded-[26px] bg-[#F7F9FC] border-2 border-white hover:border-[#F26422]/40 shadow-[0_14px_30px_rgba(14,31,42,0.07)] hover:-translate-y-1 transition-all duration-300 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F26422]"
          >
            <div className="relative z-10 flex flex-col h-full">
              <div className="w-12 h-12 rounded-2xl ds-recessed-well flex items-center justify-center text-[#F26422] mb-4">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-[#0E1F2A] mb-2">
                سخت‌افزار و سنسورها
              </h3>
              <p className="text-[12px] sm:text-[13px] text-[#475B6B] font-medium leading-6 mb-4">
                انواع ردیاب‌های ناوگان سبک و سنگین همراه با سنسورهای دما، سوخت و سوئیچ.
              </p>
              <span className="mt-auto inline-flex items-center gap-1.5 text-xs font-extrabold text-[#F26422]">
                <span>مشاهده سخت‌افزارها</span>
                <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
              </span>
            </div>
          </article>

          {/* Pillar 02: MYFARZAM (Dark Ink Card) */}
          <article
            role="button"
            tabIndex={0}
            onClick={() => onNavigatePage('software')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onNavigatePage('software');
              }
            }}
            className="relative flex flex-col p-6 sm:p-7 text-white rounded-[26px] bg-gradient-to-br from-[#1B384A] via-[#102333] to-[#09151E] border border-white/15 hover:border-[#38BDF8]/50 shadow-[0_20px_40px_rgba(10,22,30,0.25)] hover:-translate-y-1 transition-all duration-300 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
          >
            <div className="relative z-10 flex flex-col h-full">
              <div className="w-12 h-12 rounded-2xl ds-dark-recessed-well flex items-center justify-center text-[#38BDF8] mb-4 border border-white/10">
                <Monitor className="w-6 h-6" />
              </div>
              <h3 className="ds-text-sculpted-dark text-base sm:text-lg font-extrabold mb-2">
                سامانه MyFarzam
              </h3>
              <p className="text-[12px] sm:text-[13px] text-slate-300 font-medium leading-6 mb-4">
                نقشهٔ زنده، پایش محدوده‌ها، داشبورد مدیریتی و گزارش‌های تحلیلی ناوگان.
              </p>
              <span className="mt-auto inline-flex items-center gap-1.5 text-xs font-extrabold text-[#38BDF8]">
                <span>مشاهده نرم‌افزار</span>
                <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
              </span>
            </div>
          </article>

          {/* Pillar 03: DEVELOPMENT */}
          <article className="relative flex flex-col p-6 sm:p-7 rounded-[26px] bg-[#F7F9FC] border-2 border-white shadow-[0_14px_30px_rgba(14,31,42,0.07)] hover:-translate-y-1 transition-all duration-300 group">
            <div className="relative z-10">
              <div className="w-12 h-12 rounded-2xl ds-recessed-well flex items-center justify-center text-[#1E88A8] mb-4">
                <Code2 className="w-6 h-6" />
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-[#0E1F2A] mb-2">
                توسعه اختصاصی و API
              </h3>
              <p className="text-[12px] sm:text-[13px] text-[#475B6B] font-medium leading-6 mb-3">
                سفارشی‌سازی نرم‌افزار سازمانی و اتصال مستقیم و دوطرفه به سامانه‌های ERP.
              </p>
              <div
                dir="ltr"
                className="inline-flex items-center gap-2 px-3 py-1 rounded-xl ds-recessed-well text-xs font-mono font-extrabold text-[#0E1F2A]"
              >
                <span>API</span>
                <span className="text-[#F26422]">↔</span>
                <span>ERP</span>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
};
