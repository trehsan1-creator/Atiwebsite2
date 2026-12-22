import React, { useEffect, useRef, useState } from 'react';
import {
  Cpu,
  Radio,
  MapPin,
  CheckCircle2,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';
import {
  HeroNotchParams,
} from '../utils/curveGeometry';
import { SitePageId } from './CurvedHeroSection';
import { SubPageCurvedHeader } from './SubPageCurvedHeader';
import { MilestonesRoadmapSection } from './MilestonesRoadmapSection';
import { ClientsShowcaseSection } from './ClientsShowcaseSection';

interface CompanyPageProps {
  heroCurveConfig: Omit<HeroNotchParams, 'width' | 'height'>;
  showCadOverlay: boolean;
  onSelectPage: (page: SitePageId, opts?: { model?: string; service?: string }) => void;
}


const PROCESS_STEPS = [
  {
    icon: Cpu,
    title: 'نیازسنجی و انتخاب ردیاب',
    body: 'بررسی نوع خودروها و انتخاب ردیاب و سنسورهای متناسب با نیاز سازمان.',
  },
  {
    icon: Radio,
    title: 'نصب و فعال‌سازی سیم‌کارت',
    body: 'نصب ایمن سخت‌افزار روی خودروها و ثبت در سامانه پایش MyFarzam.',
  },
  {
    icon: MapPin,
    title: 'تعریف محدوده و آموزش',
    body: 'گروه‌بندی ناوگان، ترسیم محدوده‌های مجاز (Geofence) و آموزش اپراتورها.',
  },
  {
    icon: ShieldCheck,
    title: 'پشتیبانی و اتصال API',
    body: 'پایش پیوسته ارتباط، پشتیبانی فنی و اتصال وب‌سرویس به سامانه‌های داخلی.',
  },
];


export const CompanyPage: React.FC<{
  heroCurveConfig: Omit<HeroNotchParams, 'width' | 'height'>;
  showCadOverlay: boolean;
  onNavigatePage: (
    page: SitePageId,
    options?: { service?: string; model?: string; softwareTab?: string }
  ) => void;
  onOpenLoginModal: () => void;
}> = ({
  heroCurveConfig,
  showCadOverlay,
  onNavigatePage,
  onOpenLoginModal,
}) => {
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  const B2B_FAQS = [
    {
      q: 'آیا امکان اتصال ردیاب‌های قبلی سازمان ما به سامانه MyFarzam وجود دارد؟',
      a: 'بله؛ از آنجا که هسته مخابراتی و نرم‌افزاری MyFarzam به‌صورت بومی توسط تیم فنی آتی‌فرزام توسعه یافته است، پروتکل ردیاب‌های موجود ناوگان شما بررسی و بدون نیاز به تعویض سخت‌افزار در سامانه یکپارچه می‌شود.',
    },
    {
      q: 'خروجی گزارش‌ها برای واحد مالی و حسابرسی به چه صورت است؟',
      a: 'تمامی ۹ گزارش تحلیلی سامانه (شامل گزارش پیمایش، کارکرد روزانه، عملکرد گروهی، توقف‌ها، محدوده و دما) دارای خروجی استاندارد و مستقیم Excel (فرمت XLSX) با تفکیک دقیق شیفت و تاریخ شمسی هستند.',
    },
    {
      q: 'در مناطق کور جاده‌ای که آنتن موبایل قطع می‌شود، وضعیت ثبت مسیر چگونه است؟',
      a: 'ردیاب‌های سازمانی و ترانزیتی آتی‌فرزام مجهز به حافظه آفلاین (بافر داخلی) هستند؛ در نقاط فاقد پوشش شبکه، مختصات و داده‌های سنسور در حافظه دستگاه ذخیره شده و بلافاصله پس از اتصال مجدد، بدون هیچ‌گونه پرش یا حذفی روی نقشه MyFarzam بازسازی می‌شوند.',
    },
    {
      q: 'نحوه اتصال سامانه ردیابی به نرم‌افزارهای ERP، پخش یا حواله بار سازمان چگونه است؟',
      a: 'از طریق وب‌سرویس (REST API) مستند و دوطرفه آتی‌فرزام، داده‌های موقعیت، کیلومترشمار، زمان ورود و خروج از محدوده (Geofence) و دما به‌صورت خودکار به نرم‌افزارهای داخلی سازمان شما ارسال می‌گردد.',
    },
  ];

  return (
    <div dir="rtl" className="pb-6">
      <SubPageCurvedHeader
        activePage="company"
        onNavigatePage={onNavigatePage}
        onOpenLoginModal={onOpenLoginModal}
        heroCurveConfig={heroCurveConfig}
        showCadOverlay={showCadOverlay}
        tag="شرکت"
        title="درباره آتی‌فرزام و فرآیند استقرار"
        description="هویت شرکت، مزیت‌های همکاری و نقشهٔ راه استقرار سازمانی."
      />

      {/* SECTION 1: درباره ما — مسیر رشد و دستاوردهای کلیدی آتی‌فرزام (Milestones Roadmap) */}
      <section id="about-us" aria-label="درباره ما" className="w-full max-w-[1380px] mx-auto px-4 sm:px-6 pt-4 sm:pt-6">
        <MilestonesRoadmapSection />
      </section>

      {/* SECTION 2: مشتریان و همراهان آتی‌فرزام (Clients & Partners Showcase) */}
      <ClientsShowcaseSection />

      {/* Section 3: #ch-process — نقشه راه استقرار سازمانی */}
      <section
        id="ch-process"
        aria-labelledby="process-heading"
        className="w-full max-w-[1380px] mx-auto px-4 sm:px-6 py-10"
      >
        <div className="rounded-[32px] bg-[#E5EBF2]/85 border border-white p-6 sm:p-8 lg:p-10 shadow-[0_20px_50px_-15px_rgba(14,31,42,0.07)]">
          <div className="max-w-3xl mb-8">
            <span className="ds-text-engraved-orange text-xs sm:text-sm font-bold tracking-wide block mb-1.5">
              نقشه راه استقرار سازمانی
            </span>
            <h2
              id="process-heading"
              className="ds-text-embossed-light text-2xl sm:text-3xl font-extrabold text-[#0E1F2A] tracking-tight"
            >
              فرآیند ۴ مرحله‌ای تجهیز و راه‌اندازی ناوگان در آتی‌فرزام
            </h2>
            <p className="text-xs sm:text-sm text-[#526574] mt-2 leading-7">
              مسیر استاندارد همکاری با تیم‌های تدارکات، فناوری اطلاعات و مدیریت ناوگان سازمان‌ها:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {PROCESS_STEPS.map((step) => {
              const IconComp = step.icon;
              return (
                <article
                  key={step.title}
                  className="ds-neumorphic-card rounded-2xl p-5 border border-white flex flex-col justify-between hover:-translate-y-0.5 transition-all"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl ds-recessed-well flex items-center justify-center text-[#F26422] mb-3.5">
                      <IconComp className="w-5 h-5" />
                    </div>
                    <h3 className="text-sm sm:text-base font-extrabold text-[#0E1F2A] mb-1.5">
                      {step.title}
                    </h3>
                    <p className="text-xs text-[#526574] leading-6 font-medium">
                      {step.body}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Bottom Action Strip */}
          <div className="mt-8 rounded-[24px] bg-[#0E1F2A] text-white p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F26422]/20 border border-[#F26422]/40 flex items-center justify-center text-[#F26422] shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-extrabold text-white">
                  آماده بررسی ترکیب خودروها و نیازسنجی فنی ناوگان شما هستیم
                </div>
                <div className="text-xs text-slate-300 mt-0.5">
                  هماهنگی جلسه دموی آنلاین یا دریافت پیش‌فاکتور رسمی بر اساس مقیاس ناوگان
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigatePage('contact')}
                className="ds-protruding-pill inline-flex items-center gap-2 rounded-full bg-gradient-to-l from-[#FF7B3D] to-[#F26422] text-white font-extrabold text-xs px-5 py-2.5 cursor-pointer"
              >
                <span>درخواست دمو و استعلام قیمت</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: #ch-faq — سوالات متداول مدیران ناوگان و تدارکات سازمانی */}
      <section
        id="ch-faq"
        aria-labelledby="faq-heading"
        className="w-full max-w-[1380px] mx-auto px-4 sm:px-6 pb-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <span className="ds-text-engraved-orange text-xs sm:text-sm font-bold tracking-wide block">
              پاسخ به پرسش‌های فنی و تدارکات
            </span>
            <h2
              id="faq-heading"
              className="ds-text-embossed-light text-2xl sm:text-3xl font-extrabold text-[#0E1F2A]"
            >
              سوالات متداول مدیران ناوگان و فناوری اطلاعات
            </h2>
            <p className="text-xs sm:text-sm text-[#526574] leading-7">
              پرتکرارترین پرسش‌های واحدهای لجستیک، تدارکات و IT سازمان‌ها پیش از عقد قرارداد و تجهیز
              ناوگان به سخت‌افزار و سامانه MyFarzam:
            </p>
            <div className="ds-neumorphic-card rounded-2xl p-5 border border-white space-y-3">
              <div className="text-xs font-extrabold text-[#0E1F2A]">
                نیاز به ارسال اسناد RFP یا استعلام رسمی دارید؟
              </div>
              <p className="text-xs text-[#475B6B] leading-6">
                تیم مهندسی فروش آتی‌فرزام آماده ارائه مستندات فنی سخت‌افزار، جدول تطابق سنسورها و
                پیش‌فاکتور رسمی به واحد تدارکات سازمان شماست.
              </p>
              <button
                type="button"
                onClick={() => onNavigatePage('contact')}
                className="inline-flex items-center gap-2 text-xs font-extrabold text-[#F26422] hover:text-[#D95114] cursor-pointer"
              >
                <span>ارسال درخواست به واحد فروش سازمانی</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {B2B_FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={faq.q}
                  className="ds-neumorphic-card rounded-2xl border border-white overflow-hidden transition-all"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="w-full p-5 text-right flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="text-sm sm:text-[15px] font-extrabold text-[#0E1F2A]">
                      {faq.q}
                    </span>
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 transition-colors ${
                        isOpen
                          ? 'bg-[#F26422] text-white'
                          : 'ds-recessed-well text-[#0E1F2A]'
                      }`}
                    >
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-xs sm:text-[13.5px] text-[#475B6B] leading-7 border-t border-slate-200/60">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

