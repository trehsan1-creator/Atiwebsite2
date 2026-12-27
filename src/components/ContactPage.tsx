import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Check,
  Send,
  Headphones,
  Mail,
  Presentation,
  AlertCircle,
} from 'lucide-react';
import { HeroNotchParams } from '../utils/curveGeometry';
import { SitePageId } from './CurvedHeroSection';
import { SubPageCurvedHeader } from './SubPageCurvedHeader';
import { ThemedSelect } from './ThemedSelect';
import { useSiteContent } from '../lib/content';

const FLEET_SCALE_OPTIONS = [
  '۱ تا ۵ دستگاه (شخصی / کسب‌وکار کوچک)',
  '۶ تا ۳۰ دستگاه (ناوگان متوسط)',
  '۳۱ تا ۱۰۰ دستگاه (ناوگان سازمانی)',
  'بیش از ۱۰۰ دستگاه (ناوگان بزرگ / سازمانی)',
] as const;

interface ContactPageProps {
  heroCurveConfig: Omit<HeroNotchParams, 'width' | 'height'>;
  showCadOverlay: boolean;
  onNavigatePage: (
    page: SitePageId,
    options?: { service?: string; model?: string; softwareTab?: string }
  ) => void;
  onOpenLoginModal: () => void;
  initialModel?: string | null;
  initialService?: string | null;
}

type RequestKind = 'hw-sw' | 'sw' | 'custom' | 'personal';

const SENSOR_CHECKBOXES = [
  'موقعیت زنده و گزارش پیمایش',
  'ورودی سوئیچ (ACC) و ساعت کارکرد',
  'سنسور و گزارش دما (زنجیره سرد)',
  'پایش مصرف و نشت سوخت',
  'وب‌سرویس (API) و توسعه سفارشی',
];

export const ContactPage: React.FC<ContactPageProps> = ({
  heroCurveConfig,
  showCadOverlay,
  onNavigatePage,
  onOpenLoginModal,
  initialModel = null,
  initialService = null,
}) => {
  const siteContent = useSiteContent();
  const cmsContact = (siteContent?.contact || {}) as Record<string, any>;
  const supportEmail = siteContent?.global?.contact?.email?.trim() || 'support@atifarzam.ir';
  const supportChannelNote =
    siteContent?.global?.contact?.supportChannelNote?.trim() ||
    'ارسال تیکت مستقیم از منوی «پشتیبانی» داخل پنل کاربری MyFarzam';
  const demoHighlights: string[] =
    Array.isArray(cmsContact.demoHighlights) && cmsContact.demoHighlights.length > 0
      ? cmsContact.demoHighlights
      : [
          'نمایش زنده محیط وب و موبایل MyFarzam روی خودروهای نمونه',
          'تست گزارش پیمایش با «حذف اختلال GPS» و خروجی مستقیم Excel',
          'بررسی گزارش مقایسه‌ای دما/سوخت چند دستگاه روی یک نمودار',
          'پیشنهاد فنی مدل سخت‌افزار متناسب با نوع خودروهای سازمان شما',
        ];
  const fleetOptions: readonly string[] = Array.isArray(cmsContact.fleetScales) && cmsContact.fleetScales.length > 0
    ? cmsContact.fleetScales
    : FLEET_SCALE_OPTIONS;
  const sensorOptions: string[] = Array.isArray(cmsContact.sensors) && cmsContact.sensors.length > 0
    ? cmsContact.sensors
    : SENSOR_CHECKBOXES;
  const [name, setName] = useState('');
  const [org, setOrg] = useState('');
  const [phone, setPhone] = useState('');
  const [kind, setKind] = useState<RequestKind>('hw-sw');
  const [fleetScale, setFleetScale] = useState('۶ تا ۳۰ دستگاه (ناوگان متوسط)');
  const [selectedSensors, setSelectedSensors] = useState<string[]>([
    'موقعیت زنده و گزارش پیمایش',
    'ورودی سوئیچ (ACC) و ساعت کارکرد',
  ]);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Sync URL/prop prefill from hardware product card (`model`) or plan/custom CTA (`service`)
  useEffect(() => {
    if (
      initialService === 'hw-sw' ||
      initialService === 'sw' ||
      initialService === 'custom' ||
      initialService === 'personal'
    ) {
      setKind(initialService);
    }
  }, [initialService]);

  useEffect(() => {
    if (initialModel) {
      setNotes((prev) => {
        const prefix = `مدل موردنظر: ${initialModel}`;
        if (prev.includes(prefix)) return prev;
        return prev ? `${prefix}\n${prev}` : prefix;
      });
    }
  }, [initialModel]);

  const toggleSensor = (sensor: string) => {
    setSelectedSensors((prev) =>
      prev.includes(sensor)
        ? prev.filter((item) => item !== sensor)
        : [...prev, sensor]
    );
  };

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(supportEmail);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!name.trim()) {
      setErrorMsg('لطفاً نام و نام خانوادگی را وارد نمایید.');
      return;
    }
    if (!phone.trim()) {
      setErrorMsg('لطفاً شماره تماس مستقیم را وارد نمایید.');
      return;
    }
    setErrorMsg('');
    setSubmitted(false);
    setSubmitting(true);
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'demo',
          name,
          org: kind === 'personal' ? '' : org,
          phone,
          message: notes,
          meta: { kind, fleetScale, sensors: selectedSensors, model: initialModel },
        }),
      });
      if (!response.ok) throw new Error('Request failed');
      setSubmitted(true);
    } catch {
      setErrorMsg('ثبت درخواست انجام نشد. لطفاً دوباره تلاش کنید.');
    } finally {
      setSubmitting(false);
    }
  };

  const isPersonal = kind === 'personal';

  return (
    <div dir="rtl" className="pb-6">
      <SubPageCurvedHeader
        activePage="contact"
        onNavigatePage={onNavigatePage}
        onOpenLoginModal={onOpenLoginModal}
        heroCurveConfig={heroCurveConfig}
        showCadOverlay={showCadOverlay}
        tag="دمو، استعلام قیمت و پشتیبانی فنی"
        title={
          <>
            <span>گفتگو با تیم فروش سازمانی</span>
            <span className="block mt-1 sm:mt-1.5 text-white/95">
              و پشتیبانی فنی{' '}
              <span className="ds-text-orange-3d inline-block font-black">
                آتی‌فرزام
              </span>
            </span>
          </>
        }
      />

      {/* #ch-contact Grid */}
      <section
        id="ch-contact"
        aria-label="فرم درخواست دمو و راه‌های ارتباط مستقیم"
        className="w-full max-w-[1380px] mx-auto px-4 sm:px-6 pt-12 pb-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Right / Main Form (7 cols) */}
          <div className="lg:col-span-7 ds-neumorphic-card rounded-[30px] p-6 sm:p-8 border border-white">
            <form id="lead-form" onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="border-b border-slate-200/80 pb-4">
                <h2 className="ds-text-embossed-light text-lg sm:text-xl font-extrabold text-[#0E1F2A]">
                  فرم ثبت درخواست دمو و پیش‌فاکتور
                </h2>
                <p className="text-xs text-[#526574] mt-1">
                  مشخصات خود و نیازمندی‌های ناوگان را وارد کنید تا کارشناس مربوطه با شما تماس بگیرد.
                </p>
              </div>

              {initialModel && (
                <div className="rounded-2xl bg-[#0E1F2A] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2 border border-white/10">
                  <div className="flex items-center gap-2 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-[#F26422] shrink-0" />
                    <span className="text-slate-300">مدل سخت‌افزار انتخابی شما:</span>
                    <strong className="font-extrabold text-white">{initialModel}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigatePage('hardware')}
                    className="text-[11px] font-bold text-[#38BDF8] hover:underline cursor-pointer"
                  >
                    تغییر مدل از کاتالوگ
                  </button>
                </div>
              )}

              {errorMsg && (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-800 flex items-center gap-2 font-bold">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-extrabold text-[#0E1F2A] mb-1.5"
                  >
                    نام و نام خانوادگی *
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (submitted) setSubmitted(false);
                    }}
                    placeholder="مثلاً: علی محمدی"
                    className="w-full rounded-xl ds-recessed-well px-3.5 py-2.5 text-xs text-[#0E1F2A] focus:outline-none focus:ring-2 focus:ring-[#F26422]"
                  />
                </div>

                {!isPersonal && (
                  <div data-org-only="true">
                    <label
                      htmlFor="contact-org"
                      className="block text-xs font-extrabold text-[#0E1F2A] mb-1.5"
                    >
                      نام سازمان / شرکت (برای ناوگان سازمانی)
                    </label>
                    <input
                      id="contact-org"
                      name="org"
                      type="text"
                      value={org}
                      onChange={(e) => setOrg(e.target.value)}
                      placeholder="مثلاً: شرکت پخش البرز"
                      className="w-full rounded-xl ds-recessed-well px-3.5 py-2.5 text-xs text-[#0E1F2A] focus:outline-none focus:ring-2 focus:ring-[#F26422]"
                    />
                  </div>
                )}

                <div className={isPersonal ? '' : 'sm:col-span-2'}>
                  <label
                    htmlFor="contact-phone"
                    className="block text-xs font-extrabold text-[#0E1F2A] mb-1.5"
                  >
                    شماره تماس مستقیم *
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    dir="ltr"
                    required
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (submitted) setSubmitted(false);
                    }}
                    placeholder="0912..."
                    className="w-full rounded-xl ds-recessed-well px-3.5 py-2.5 text-xs text-[#0E1F2A] font-mono text-left focus:outline-none focus:ring-2 focus:ring-[#F26422]"
                  />
                </div>
              </div>

              {/* 1. Request Kind Radio Pills */}
              <div>
                <span className="block text-xs font-extrabold text-[#0E1F2A] mb-2">
                  نوع درخواست شما
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    { value: 'hw-sw', label: 'سخت‌افزار + نرم‌افزار سازمانی' },
                    { value: 'sw', label: 'فقط نرم‌افزار MyFarzam' },
                    { value: 'custom', label: 'توسعه اختصاصی و API' },
                    { value: 'personal', label: 'کاربری شخصی' },
                  ].map((opt) => {
                    const active = kind === opt.value;
                    return (
                      <label
                        key={opt.value}
                        className={`flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-xs font-bold cursor-pointer border transition-colors ${
                          active
                            ? 'bg-[#0E1F2A] text-white border-[#0E1F2A] shadow-sm'
                            : 'ds-recessed-well text-[#2D4252] border-transparent hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="kind"
                          value={opt.value}
                          checked={active}
                          onChange={() => setKind(opt.value as RequestKind)}
                          className="accent-[#F26422]"
                        />
                        <span>{opt.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Fleet Scale Select (Hidden when personal) */}
              {!isPersonal && (
                <div data-org-only="true">
                  <label
                    htmlFor="contact-fleet"
                    className="block text-xs font-extrabold text-[#0E1F2A] mb-1.5"
                  >
                    تعداد خودروها / مقیاس ناوگان
                  </label>
                  <ThemedSelect
                    id="contact-fleet"
                    name="fleet"
                    value={fleetScale}
                    onChange={setFleetScale}
                    options={fleetOptions}
                    ariaLabel="تعداد خودروها / مقیاس ناوگان"
                  />
                </div>
              )}

              {/* Sensor Checkboxes */}
              <div>
                <span className="block text-xs font-extrabold text-[#0E1F2A] mb-2">
                  سنسورها و قابلیت‌های موردنیاز در MyFarzam
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {sensorOptions.map((sensor) => {
                    const checked = selectedSensors.includes(sensor);
                    return (
                      <label
                        key={sensor}
                        className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold cursor-pointer border transition-colors ${
                          checked
                            ? 'bg-[#F26422]/10 border-[#F26422]/40 text-[#0E1F2A]'
                            : 'bg-white/70 border-slate-200/80 text-[#4A5E6D]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSensor(sensor)}
                          className="accent-[#F26422]"
                        />
                        <span>{sensor}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Notes / Selected Hardware Model */}
              <div>
                <label
                  htmlFor="contact-notes"
                  className="block text-xs font-extrabold text-[#0E1F2A] mb-1.5"
                >
                  مدل سخت‌افزار انتخابی یا توضیحات تکمیلی
                </label>
                <textarea
                  id="contact-notes"
                  name="notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="مثلاً: نیاز به تجهیز ۲۰ دستگاه کامیون یخچالی به سنسور دما و اتصال API به نرم‌افزار پخش..."
                  className="w-full rounded-xl ds-recessed-well px-3.5 py-2.5 text-xs text-[#0E1F2A] leading-6 focus:outline-none focus:ring-2 focus:ring-[#F26422]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full ds-protruding-pill inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-l from-[#FF7B3D] to-[#F26422] hover:from-[#F26422] hover:to-[#D95114] text-white font-extrabold text-xs sm:text-sm py-3.5 px-6 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>ثبت درخواست دمو و دریافت پیش‌فاکتور</span>
              </button>

              {submitted && (
                <div
                  role="status"
                  className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-extrabold text-emerald-800 flex items-center gap-2.5"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>
                    ✓ درخواست شما با موفقیت ثبت شد. کارشناس مربوطه به‌زودی با شما تماس می‌گیرد.
                  </span>
                </div>
              )}
            </form>
          </div>

          {/* Left / Direct Contact Channels Aside (5 cols) */}
          <aside className="lg:col-span-5 space-y-5">
            <div className="rounded-[30px] bg-[#0E1F2A] text-white p-6 sm:p-7 border border-slate-800 shadow-xl space-y-5">
              <div className="flex items-center gap-2.5">
                <Headphones className="w-5 h-5 text-[#F26422]" />
                <h3 className="ds-text-sculpted-dark text-base sm:text-lg font-extrabold text-white">
                  راه‌های ارتباط مستقیم (پشتیبانی و فروش)
                </h3>
              </div>

              {/* Channel 1: In-panel Support */}
              <div className="rounded-2xl ds-dark-recessed-well p-4 border border-white/10 space-y-2">
                <span className="text-xs font-extrabold text-[#F26422] block">
                  ارتباط در پیام‌رسان‌های پشتیبانی
                </span>
                <p className="text-xs text-slate-300 leading-6">
                  دسترسی مستقیم از داخل منوی «پشتیبانی» سامانه MyFarzam برای ارسال تیکت، تصویر یا تنظیمات IMEI:
                </p>
                <div className="rounded-xl bg-white/8 px-3.5 py-2.5 text-xs font-bold text-[#38BDF8] border border-white/10">
                  {supportChannelNote}
                </div>
              </div>

              {/* Channel 2: Official Email & RFP */}
              <div className="rounded-2xl ds-dark-recessed-well p-4 border border-white/10 space-y-2.5">
                <span className="text-xs font-extrabold text-[#38BDF8] flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  <span>مکاتبات رسمی، مناقصات و ارسال RFP</span>
                </span>
                <p className="text-xs text-slate-300 leading-6">
                  ارسال اسناد مناقصه، استعلام‌های رسمی تدارکات و مستندات فنی وب‌سرویس:
                </p>
                <div className="flex items-center justify-between gap-2 rounded-xl bg-white/8 px-3.5 py-2 border border-white/10">
                  <span dir="ltr" className="font-mono text-xs font-bold text-white">
                    {supportEmail}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#F26422] hover:bg-[#FF7B3D] text-white px-2.5 py-1 text-[11px] font-extrabold transition-colors cursor-pointer"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>کپی شد ✓</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>کپی ایمیل</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Demo Session Highlights */}
              <div className="rounded-2xl bg-white/5 p-5 border border-white/10 space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-white">
                  <Presentation className="w-4 h-4 text-[#F26422]" />
                  <span>در جلسه دموی آنلاین چه مواردی ارائه می‌شود؟</span>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-300 leading-6">
                  {demoHighlights.map((item, idx) => (
                    <li key={`demo-${idx}`} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#38BDF8] shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};
