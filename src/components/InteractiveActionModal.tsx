import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, AlertCircle, Play, ShieldCheck, PhoneCall, Cpu } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { AfProductItem } from '../utils/curveGeometry';

export type ModalMode = 'demo' | 'consultation' | 'login' | 'video' | 'features' | 'product-order' | null;

interface InteractiveActionModalProps {
  mode: ModalMode;
  selectedProduct?: AfProductItem | null;
  onClose: () => void;
  onNavigateToSoftware?: () => void;
  onNavigateToContact?: () => void;
}

export const InteractiveActionModal: React.FC<InteractiveActionModalProps> = ({
  mode,
  selectedProduct = null,
  onClose,
  onNavigateToSoftware,
  onNavigateToContact,
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [fleetSize, setFleetSize] = useState('۶ تا ۳۰ دستگاه (ناوگان متوسط)');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setSubmitted(false);
    setErrorMsg('');
  }, [mode, selectedProduct]);

  if (!mode) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!fullName.trim() || fullName.trim().length < 3) {
      setErrorMsg(
        mode === 'login'
          ? 'لطفاً نام کاربری یا شماره موبایل ثبت‌شده در MyFarzam را وارد نمایید.'
          : 'لطفاً نام و نام خانوادگی یا نام سازمان را وارد نمایید.'
      );
      return;
    }
    if (!phone.trim() || phone.trim().length < 6) {
      setErrorMsg(
        mode === 'login'
          ? 'لطفاً رمز عبور حساب کاربری خود را وارد نمایید.'
          : 'لطفاً شماره تماس معتبر وارد نمایید.'
      );
      return;
    }
    setErrorMsg('');
    if (mode === 'login') {
      setSubmitted(true);
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'demo',
          name: fullName,
          phone,
          meta: { fleetScale: fleetSize, model: selectedProduct?.name, request: mode },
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

  const resetAndClose = () => {
    setSubmitted(false);
    setErrorMsg('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#08131B]/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      dir="rtl"
    >
      <div className="relative w-full max-w-lg rounded-[28px] bg-white border border-slate-200 shadow-2xl overflow-hidden">
        {/* Top Header */}
        <div className="bg-[#0E1F2A] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandLogo variant="light" size="sm" />
            <span className="text-xs text-[#F26422] font-bold border-r border-white/15 pr-3">
              {mode === 'demo' && 'دموی سامانه MyFarzam'}
              {mode === 'consultation' && 'مشاوره و استعلام قیمت ناوگان'}
              {mode === 'login' && 'ورود به پنل MyFarzam'}
              {mode === 'video' && 'پیش‌نمایش سامانه MyFarzam'}
              {mode === 'features' && 'امکانات پلتفرم MyFarzam'}
              {mode === 'product-order' && 'استعلام قیمت و کاتالوگ سخت‌افزار'}
            </span>
          </div>

          <button
            type="button"
            onClick={resetAndClose}
            aria-label="بستن پنجره"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6">
          {mode === 'video' || mode === 'features' ? (
            <div className="space-y-4">
              <h3 id="modal-title" className="text-lg font-black text-[#0E1F2A]">
                {mode === 'video'
                  ? 'پیش‌نمایش زنده سامانه مدیریت هوشمند ناوگان آتی‌فرزام (MyFarzam)'
                  : 'خلاصه امکانات پلتفرم نرم‌افزاری و گزارش‌گیری MyFarzam'}
              </h3>
              <div className="relative rounded-2xl bg-[#0B1922] p-5 text-white overflow-hidden border border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-300 mb-4">
                  <span className="flex items-center gap-1.5 text-[#F26422] font-bold">
                    <Play className="w-3.5 h-3.5 fill-[#F26422]" />
                    پایش زنده و تله‌متری MyFarzam
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">RTL / Jalali</span>
                </div>
                <div className="grid grid-cols-3 gap-2.5 text-center my-4">
                  <div className="rounded-xl bg-white/8 p-3">
                    <div className="text-lg font-black text-[#38BDF8]">۹۹.۹٪</div>
                    <div className="text-[11px] text-slate-300 mt-0.5">پایداری ارتباط و ثبت نقطه</div>
                  </div>
                  <div className="rounded-xl bg-white/8 p-3">
                    <div className="text-lg font-black text-[#F26422]">۹ گزارش</div>
                    <div className="text-[11px] text-slate-300 mt-0.5">تحلیلی با خروجی Excel</div>
                  </div>
                  <div className="rounded-xl bg-white/8 p-3">
                    <div className="text-lg font-black text-emerald-400">&lt; 2m / API</div>
                    <div className="text-[11px] text-slate-300 mt-0.5">دقت موقعیت و اتصال ERP</div>
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  نمایش زنده محیط وب و موبایل MyFarzam، تست گزارش پیمایش با «حذف اختلال GPS» و خروجی مستقیم Excel و بررسی گزارش مقایسه‌ای دما/سوخت چند دستگاه روی یک نمودار.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                {onNavigateToSoftware && (
                  <button
                    type="button"
                    onClick={() => {
                      resetAndClose();
                      onNavigateToSoftware();
                    }}
                    className="rounded-full bg-[#F26422] hover:bg-[#D95114] text-white text-xs font-extrabold px-5 py-2.5 cursor-pointer"
                  >
                    ورود به صفحه کامل نرم‌افزار MyFarzam
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="rounded-full bg-[#0E1F2A] text-white text-xs font-bold px-5 py-2.5 cursor-pointer mr-auto"
                >
                  بستن پنجره
                </button>
              </div>
            </div>
          ) : submitted ? (
            <div className="py-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 id="modal-title" className="text-lg font-black text-[#0E1F2A]">
                {mode === 'login'
                  ? 'درخواست اتصال به پنل کاربری بررسی شد'
                  : 'درخواست شما با موفقیت ثبت شد'}
              </h3>
              <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                {mode === 'login' ? (
                  <>
                    برای دسترسی به سرور اختصاصی سازمان خود یا دریافت حساب آزمایشی دمو برای{' '}
                    <span className="font-bold text-[#0E1F2A]">{fullName}</span>، می‌توانید هم‌اکنون
                    شبیه‌ساز زنده MyFarzam را مشاهده نمایید.
                  </>
                ) : (
                  <>
                    کارشناس مربوطه در تیم فروش سازمانی و پشتیبانی فنی آتی‌فرزام به‌زودی با{' '}
                    <span className="font-bold text-[#0E1F2A]">{fullName}</span> تماس می‌گیرد.
                  </>
                )}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                {mode === 'login' && onNavigateToSoftware && (
                  <button
                    type="button"
                    onClick={() => {
                      resetAndClose();
                      onNavigateToSoftware();
                    }}
                    className="rounded-full bg-[#0E1F2A] text-white text-xs font-bold px-5 py-2.5 cursor-pointer"
                  >
                    مشاهده شبیه‌ساز زنده MyFarzam
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="rounded-full bg-[#F26422] text-white text-xs font-bold px-6 py-2.5 cursor-pointer"
                >
                  بازگشت به سایت
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <h3 id="modal-title" className="text-lg font-black text-[#0E1F2A]">
                  {mode === 'login'
                    ? 'ورود به پنل کاربری MyFarzam'
                    : mode === 'product-order' && selectedProduct
                    ? `استعلام قیمت و کاتالوگ: ${selectedProduct.name}`
                    : 'هماهنگی جلسه دموی آنلاین و دریافت پیش‌فاکتور'}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {mode === 'login'
                    ? 'مشخصات حساب سازمانی یا شخصی خود را برای ورود به سامانه MyFarzam وارد نمایید.'
                    : 'اطلاعات زیر را تکمیل کنید تا کارشناسان فروش سازمانی آتی‌فرزام با شما تماس بگیرند.'}
                </p>
              </div>

              {mode === 'product-order' && selectedProduct && (
                <div className="rounded-2xl bg-[#EFF2F6] p-3.5 border border-slate-200 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#0E1F2A] text-[#F26422] flex items-center justify-center shrink-0">
                      <Cpu className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-[#0E1F2A]" dir="ltr">
                        {selectedProduct.seriesCode}
                      </div>
                      <div className="text-[11px] text-slate-600">
                        {selectedProduct.name}
                      </div>
                    </div>
                  </div>
                  <div className="text-left">
                    <div className="text-[10px] text-[#1E88A8] font-bold">
                      {selectedProduct.tag}
                    </div>
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="modal-fullname"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  {mode === 'login' ? 'نام کاربری یا کد سازمانی' : 'نام و نام خانوادگی / نام سازمان'}
                </label>
                <input
                  id="modal-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={mode === 'login' ? 'مثلاً: admin@alborz-fleet' : 'مثلاً: شرکت پخش البرز'}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs text-[#0E1F2A] focus:outline-none focus:border-[#F26422]"
                />
              </div>

              <div>
                <label
                  htmlFor="modal-phone"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  {mode === 'login' ? 'رمز عبور حساب کاربری' : 'شماره تماس مستقیم'}
                </label>
                <input
                  id="modal-phone"
                  type={mode === 'login' ? 'password' : 'tel'}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={mode === 'login' ? '••••••••' : '0912...'}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs text-[#0E1F2A] focus:outline-none focus:border-[#F26422] font-mono"
                />
              </div>

              {mode !== 'login' && (
                <div>
                  <label
                    htmlFor="modal-fleet-size"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    تعداد خودروها / مقیاس ناوگان
                  </label>
                  <select
                    id="modal-fleet-size"
                    value={fleetSize}
                    onChange={(e) => setFleetSize(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs text-[#0E1F2A] bg-white focus:outline-none focus:border-[#F26422]"
                  >
                    <option value="۱ تا ۵ دستگاه (شخصی / کسب‌وکار کوچک)">
                      ۱ تا ۵ دستگاه (شخصی / کسب‌وکار کوچک)
                    </option>
                    <option value="۶ تا ۳۰ دستگاه (ناوگان متوسط)">
                      ۶ تا ۳۰ دستگاه (ناوگان متوسط)
                    </option>
                    <option value="۳۱ تا ۱۰۰ دستگاه (ناوگان سازمانی)">
                      ۳۱ تا ۱۰۰ دستگاه (ناوگان سازمانی)
                    </option>
                    <option value="بیش از ۱۰۰ دستگاه (ناوگان بزرگ / سازمانی)">
                      بیش از ۱۰۰ دستگاه (ناوگان بزرگ / سازمانی)
                    </option>
                  </select>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                {mode === 'login' && onNavigateToContact ? (
                  <button
                    type="button"
                    onClick={() => {
                      resetAndClose();
                      onNavigateToContact();
                    }}
                    className="text-xs font-bold text-[#1E88A8] hover:text-[#F26422] cursor-pointer"
                  >
                    هنوز حساب سازمانی ندارید؟ درخواست دمو
                  </button>
                ) : (
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <ShieldCheck className="w-4 h-4 text-[#1E88A8]" />
                    <span>پشتیبانی مستقیم فنی</span>
                  </div>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-l from-[#FF7B3D] to-[#F26422] hover:from-[#F26422] hover:to-[#D95114] text-white font-extrabold text-xs px-6 py-2.5 shadow-md cursor-pointer"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>
                    {mode === 'login'
                      ? 'ورود به MyFarzam'
                      : 'ثبت درخواست دمو و پیش‌فاکتور'}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

