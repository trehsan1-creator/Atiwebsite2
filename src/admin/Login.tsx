import React, { useState } from 'react';
import { LogIn, Lock, Mail, ShieldCheck, Layers, Inbox, Image as ImageIcon } from 'lucide-react';
import { api, setToken, type AdminUser } from './api';
import { Button, Field, inputCls } from './ui';
import { BrandLogo } from '../components/BrandLogo';

export const Login: React.FC<{ onSuccess: (token: string, user: AdminUser) => void }> = ({ onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api<{ token: string; user: AdminUser }>('/api/auth/login', {
        method: 'POST',
        body: { email: email.trim(), password },
        token: null,
      });
      setToken(res.token);
      onSuccess(res.token, res.user);
    } catch (err: any) {
      setError(err?.message || 'ورود ناموفق بود.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#F3F5F8] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-[#0E1F2A]/10 bg-white shadow-[0_16px_48px_rgba(6,18,27,0.10)]">
        {/* Brand panel */}
        <div className="lg:col-span-5 bg-[#102333] text-white p-8 flex flex-col justify-between relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-[0.07] pointer-events-none"
            style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.9) 1px, transparent 1px)', backgroundSize: '18px 18px' }}
          />
          <div className="relative">
            <BrandLogo variant="light" size="sm" animateOnHover={false} />
            <h1 className="text-[22px] font-semibold mt-8 leading-relaxed">پنل مدیریت محتوای سایت</h1>
            <p className="text-[13px] text-slate-300 mt-2 leading-7">
              محتوای همهٔ صفحات، رسانه‌ها، پیام‌های دریافتی و کاربران را از یک‌جا مدیریت کنید.
            </p>
          </div>
          <ul className="relative mt-8 space-y-3 text-[13px] text-slate-200">
            <li className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center text-[#F26422]">
                <Layers className="w-4 h-4" strokeWidth={1.5} />
              </span>
              ویرایش محتوای صفحه اصلی، سخت‌افزار، نرم‌افزار، شرکت و تماس
            </li>
            <li className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center text-[#F26422]">
                <ImageIcon className="w-4 h-4" strokeWidth={1.5} />
              </span>
              کتابخانه رسانه با آپلود تصویر و کپی سریع آدرس
            </li>
            <li className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center text-[#F26422]">
                <Inbox className="w-4 h-4" strokeWidth={1.5} />
              </span>
              صندوق درخواست دمو، پیام‌های تماس و خبرنامه
            </li>
          </ul>
          <div className="relative mt-8 text-xs text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            دسترسی ادمین و ویرایشگر با نقش‌های تفکیک‌شده
          </div>
        </div>

        {/* Form panel */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <h2 className="text-[18px] font-semibold text-[#0E1F2A]">ورود به پنل</h2>
          <p className="text-[12px] text-[#8395A4] mt-1.5 mb-6">با حساب کاربری خود وارد شوید.</p>

          <form onSubmit={submit} className="space-y-4">
            <Field label="ایمیل" required>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8395A4] absolute right-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  dir="ltr"
                  required
                  autoFocus
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@atifarzam.ir"
                  className={`${inputCls} pr-9`}
                />
              </div>
            </Field>
            <Field label="رمز عبور" required>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8395A4] absolute right-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  dir="ltr"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${inputCls} pr-9`}
                />
              </div>
            </Field>

            {error && (
              <div className="rounded-xl border border-[#B42318]/20 bg-[#B42318]/5 px-3.5 py-2.5 text-[12px] text-[#B42318] leading-6">
                {error}
              </div>
            )}

            <Button type="submit" variant="primary" loading={loading} className="w-full !py-2.5 !text-[14px]">
              <LogIn className="w-4 h-4" />
              ورود به پنل مدیریت
            </Button>
          </form>

          <div className="mt-6 rounded-xl bg-[#F7F9FB] border border-[#0E1F2A]/8 px-4 py-3 text-[12px] text-[#526574] leading-6">
            <span className="font-medium text-[#0E1F2A]">ورود پیش‌فرض (پس از اولین راه‌اندازی):</span>
            <div className="mt-1 font-mono text-xs text-[#0E1F2A]" dir="ltr">
              admin@atifarzam.ir / Admin@1234
              <br />
              editor@atifarzam.ir / Editor@1234
            </div>
            <div className="mt-1 text-xs text-[#8395A4]">برای امنیت بیشتر، پس از ورود رمزها را از بخش کاربران تغییر دهید.</div>
          </div>

          <a href="/" className="mt-4 min-h-11 px-1 text-xs font-medium text-[#526574] hover:text-[#0E1F2A] inline-flex items-center gap-1.5">
            ← بازگشت به سایت
          </a>
        </div>
      </div>
    </div>
  );
};
