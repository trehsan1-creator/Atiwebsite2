import React, { useState } from 'react';
import {
  KeyRound,
  ShieldCheck,
  UserPlus,
  Mail,
  Lock,
  User,
  CheckCircle2,
  Copy,
  Check,
  Terminal,
  ArrowLeft,
} from 'lucide-react';
import { api, setToken, type AdminUser } from './api';
import { Button, Field, inputCls } from './ui';
import { BrandLogo } from '../components/BrandLogo';

const POWERSHELL_CMD = `$b = New-Object byte[] 24; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); "BOOTSTRAP_SETUP_KEY=" + [Convert]::ToBase64String($b).Replace('+','-').Replace('/','_').TrimEnd('=')`;

export const SetupWizard: React.FC<{
  onComplete: (token: string, user: AdminUser) => void;
}> = ({ onComplete }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [setupKey, setSetupKey] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [copied, setCopied] = useState(false);

  const verifyKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api('/api/auth/verify-setup-key', {
        method: 'POST',
        body: { setupKey: setupKey.trim() },
        token: null,
      });
      setStep(2);
    } catch (err: any) {
      setError(err?.message || 'کلید راه‌اندازی اولیه نامعتبر است.');
    } finally {
      setLoading(false);
    }
  };

  const createAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('رمز عبور و تکرار آن یکسان نیستند.');
      return;
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setError('رمز عبور باید حداقل ۸ کاراکتر و شامل حروف انگلیسی و عدد باشد.');
      return;
    }
    setLoading(true);
    try {
      const res = await api<{ token: string; user: AdminUser }>('/api/auth/setup', {
        method: 'POST',
        body: {
          setupKey: setupKey.trim(),
          name: name.trim(),
          email: email.trim(),
          password,
        },
        token: null,
      });
      setToken(res.token);
      onComplete(res.token, res.user);
    } catch (err: any) {
      setError(err?.message || 'ایجاد حساب مدیر اصلی ناموفق بود.');
    } finally {
      setLoading(false);
    }
  };

  const copyPowerShell = async () => {
    try {
      await navigator.clipboard.writeText(POWERSHELL_CMD);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#F3F5F8] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-[#0E1F2A]/10 bg-white shadow-[0_16px_48px_rgba(6,18,27,0.10)]">
        {/* Brand / Steps panel */}
        <div className="lg:col-span-5 bg-[#102333] text-white p-8 flex flex-col justify-between relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-[0.07] pointer-events-none"
            style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.9) 1px, transparent 1px)', backgroundSize: '18px 18px' }}
          />
          <div className="relative">
            <BrandLogo variant="light" size="sm" animateOnHover={false} />
            <div className="inline-flex items-center gap-1.5 mt-7 rounded-full bg-[#F26422]/15 border border-[#F26422]/30 px-3 py-1 text-[11px] font-medium text-[#FF9A66]">
              <ShieldCheck className="w-3.5 h-3.5" />
              راه‌اندازی امن سرور جدید
            </div>
            <h1 className="text-[21px] font-semibold mt-4 leading-relaxed">
              ایجاد حساب مدیر اصلی
            </h1>
            <p className="text-[13px] text-slate-300 mt-2 leading-7">
              هیچ رمز پیش‌فرضی در سیستم وجود ندارد. با وارد کردن کلید یک‌بارمصرف راه‌اندازی، مدیر اصلی را تعریف کنید؛ بلافاصله پس از آن، کلید برای همیشه باطل می‌شود.
            </p>
          </div>

          <ol className="relative mt-8 space-y-3 text-[13px]">
            <li className={`flex items-center gap-3 rounded-xl px-3 py-2.5 border ${step === 1 ? 'bg-white/[0.08] border-[#F26422]/60 text-white' : 'bg-white/[0.04] border-white/10 text-emerald-300'}`}>
              <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${step === 1 ? 'bg-[#F26422] text-white' : 'bg-emerald-500/20 text-emerald-300'}`}>
                {step > 1 ? <CheckCircle2 className="w-4 h-4" /> : <KeyRound className="w-4 h-4" />}
              </span>
              <div>
                <div className="font-medium">۱. تایید کلید راه‌اندازی</div>
                <div className="text-[11px] text-slate-400">BOOTSTRAP_SETUP_KEY</div>
              </div>
            </li>
            <li className={`flex items-center gap-3 rounded-xl px-3 py-2.5 border ${step === 2 ? 'bg-white/[0.08] border-[#F26422]/60 text-white' : 'bg-white/[0.02] border-white/10 text-slate-400'}`}>
              <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${step === 2 ? 'bg-[#F26422] text-white' : 'bg-white/[0.06] text-slate-400'}`}>
                <UserPlus className="w-4 h-4" />
              </span>
              <div>
                <div className="font-medium">۲. ساخت یوزر و رمز ادمین اصلی</div>
                <div className="text-[11px] text-slate-400">ذخیره امن با scrypt در SQLite</div>
              </div>
            </li>
          </ol>

          <div className="relative mt-8 text-[11px] text-slate-400">
            پایگاه داده: <span dir="ltr" className="font-mono text-slate-300">SQLite (WAL)</span>
          </div>
        </div>

        {/* Form panel */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          {step === 1 ? (
            <>
              <h2 className="text-[18px] font-semibold text-[#0E1F2A]">مرحله ۱: ورود کلید راه‌اندازی اولیه</h2>
              <p className="text-[12px] text-[#8395A4] mt-1.5 mb-6 leading-6">
                کلید یک‌بارمصرف <bdi dir="ltr" className="font-mono text-[#0E1F2A]">BOOTSTRAP_SETUP_KEY</bdi> را که در PowerShell یا متغیر محیطی سرور ساخته‌اید وارد کنید.
              </p>

              <form onSubmit={verifyKey} className="space-y-4">
                <Field label="کلید راه‌اندازی اولیه (Setup Key)" required>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-[#8395A4] absolute right-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      dir="ltr"
                      required
                      autoFocus
                      autoComplete="off"
                      value={setupKey}
                      onChange={(e) => setSetupKey(e.target.value)}
                      placeholder="کلید رندوم را اینجا قرار دهید"
                      className={`${inputCls} pr-9 font-mono text-[13px]`}
                    />
                  </div>
                </Field>

                {error && (
                  <div className="rounded-xl border border-[#B42318]/20 bg-[#B42318]/5 px-3.5 py-2.5 text-[12px] text-[#B42318] leading-6">
                    {error}
                  </div>
                )}

                <Button type="submit" variant="primary" loading={loading} className="w-full !py-2.5 !text-[14px]">
                  بررسی کلید و ادامه
                  <ArrowLeft className="w-4 h-4" />
                </Button>
              </form>

              <div className="mt-6 pt-5 border-t border-[#0E1F2A]/8">
                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#526574] hover:text-[#0E1F2A] cursor-pointer"
                >
                  <Terminal className="w-3.5 h-3.5 text-[#F26422]" />
                  دستور ساخت کلید رندوم در PowerShell
                </button>
                {showHint && (
                  <div className="mt-2.5 rounded-xl bg-[#0E1F2A] text-slate-200 p-3 relative">
                    <pre dir="ltr" className="text-[11px] font-mono overflow-x-auto whitespace-pre-wrap break-all pr-10 leading-5">
                      {POWERSHELL_CMD}
                    </pre>
                    <button
                      type="button"
                      onClick={copyPowerShell}
                      title="کپی دستور"
                      className="absolute top-2.5 left-2.5 p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="inline-flex items-center gap-1.5 w-fit rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11.5px] font-medium text-emerald-700 mb-3">
                <CheckCircle2 className="w-3.5 h-3.5" />
                کلید راه‌اندازی تایید شد
              </div>
              <h2 className="text-[18px] font-semibold text-[#0E1F2A]">مرحله ۲: ساخت حساب مدیر اصلی</h2>
              <p className="text-[12px] text-[#8395A4] mt-1.5 mb-5 leading-6">
                اطلاعات ورود مدیر اصلی سایت را وارد کنید. پس از ثبت، کلید راه‌اندازی باطل می‌شود.
              </p>

              <form onSubmit={createAdmin} className="space-y-3.5">
                <Field label="نام و نام خانوادگی مدیر" required>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#8395A4] absolute right-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      autoFocus
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="مثلاً: احسان ..."
                      className={`${inputCls} pr-9`}
                    />
                  </div>
                </Field>

                <Field label="ایمیل ورود مدیر" required>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#8395A4] absolute right-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      dir="ltr"
                      required
                      autoComplete="username"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@atifarzam.ir"
                      className={`${inputCls} pr-9`}
                    />
                  </div>
                </Field>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="رمز عبور اصلی" required hint="حداقل ۸ کاراکتر، شامل حرف و عدد">
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#8395A4] absolute right-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        dir="ltr"
                        required
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className={`${inputCls} pr-9`}
                      />
                    </div>
                  </Field>

                  <Field label="تکرار رمز عبور" required>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#8395A4] absolute right-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        dir="ltr"
                        required
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className={`${inputCls} pr-9`}
                      />
                    </div>
                  </Field>
                </div>

                {error && (
                  <div className="rounded-xl border border-[#B42318]/20 bg-[#B42318]/5 px-3.5 py-2.5 text-[12px] text-[#B42318] leading-6">
                    {error}
                  </div>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <Button type="button" variant="secondary" onClick={() => { setStep(1); setError(''); }} disabled={loading}>
                    بازگشت
                  </Button>
                  <Button type="submit" variant="primary" loading={loading} className="flex-1 !py-2.5 !text-[14px]">
                    <UserPlus className="w-4 h-4" />
                    ایجاد مدیر اصلی و ورود به پنل
                  </Button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
