import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { X, CheckCircle2, AlertCircle, Info, Loader2 } from 'lucide-react';

export const inputCls =
  'w-full rounded-[10px] border border-[#0E1F2A]/12 bg-white px-3 py-2 text-[13px] text-[#0E1F2A] placeholder:text-[#8395A4] focus:outline-none focus:border-[#F26422] focus:ring-2 focus:ring-[#F26422]/15 transition-colors';

type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'dark';

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: BtnVariant;
    size?: 'sm' | 'md';
    loading?: boolean;
  }
> = ({ variant = 'secondary', size = 'md', loading = false, className = '', children, disabled, ...rest }) => {
  const base =
    'inline-flex items-center justify-center gap-1.5 rounded-[10px] font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F26422]/40';
  const sizes = size === 'sm' ? 'text-[12px] px-2.5 py-1.5' : 'text-[13px] px-3.5 py-2';
  const variants: Record<BtnVariant, string> = {
    primary: 'bg-[#F26422] text-white hover:bg-[#D95114]',
    dark: 'bg-[#102333] text-white hover:bg-[#1B3445]',
    secondary: 'bg-white text-[#0E1F2A] border border-[#0E1F2A]/12 hover:border-[#0E1F2A]/25 hover:bg-[#F7F9FB]',
    ghost: 'text-[#526574] hover:text-[#0E1F2A] hover:bg-[#0E1F2A]/5',
    danger: 'bg-white text-[#B42318] border border-[#B42318]/25 hover:bg-[#B42318]/5',
  };
  return (
    <button className={`${base} ${sizes} ${variants[variant]} ${className}`} disabled={disabled || loading} {...rest}>
      {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
      {children}
    </button>
  );
};

export const Field: React.FC<{ label: string; hint?: string; required?: boolean; children: React.ReactNode; className?: string }> = ({
  label,
  hint,
  required,
  children,
  className = '',
}) => (
  <label className={`block ${className}`}>
    <span className="block text-[12px] font-medium text-[#0E1F2A] mb-1.5">
      {label}
      {required && <span className="text-[#F26422]"> *</span>}
    </span>
    {children}
    {hint && <span className="block text-[11px] text-[#8395A4] mt-1 leading-5">{hint}</span>}
  </label>
);

export const Badge: React.FC<{ tone?: 'neutral' | 'orange' | 'green' | 'amber' | 'red' | 'blue'; children: React.ReactNode; className?: string }> = ({
  tone = 'neutral',
  children,
  className = '',
}) => {
  const tones: Record<string, string> = {
    neutral: 'bg-[#0E1F2A]/6 text-[#526574]',
    orange: 'bg-[#F26422]/10 text-[#C2410C]',
    green: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
    red: 'bg-red-50 text-red-700',
    blue: 'bg-sky-50 text-sky-700',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
};

export const Toggle: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label?: string }> = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer ${checked ? 'bg-[#F26422]' : 'bg-[#0E1F2A]/15'}`}
  >
    <span className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${checked ? '-translate-x-4' : '-translate-x-0.5'}`} style={{ transform: checked ? 'translateX(-18px)' : 'translateX(-2px)' }} />
  </button>
);

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  wide?: boolean;
}> = ({ open, onClose, title, children, footer, wide }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" dir="rtl">
      <div className="absolute inset-0 bg-[#06121B]/55" onClick={onClose} />
      <div className={`relative z-10 w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} max-h-[88vh] flex flex-col rounded-2xl bg-white border border-[#0E1F2A]/10 shadow-[0_16px_48px_rgba(6,18,27,0.25)]`}>
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#0E1F2A]/8">
          <h3 className="text-[15px] font-semibold text-[#0E1F2A]">{title}</h3>
          <button type="button" onClick={onClose} aria-label="بستن" className="p-1 rounded-lg text-[#526574] hover:bg-[#0E1F2A]/6 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-5 py-4 overflow-y-auto flex-1">{children}</div>
        {footer && <div className="px-5 py-3 border-t border-[#0E1F2A]/8 flex items-center justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
};

export const ConfirmDialog: React.FC<{
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
  loading?: boolean;
}> = ({ open, title, message, confirmLabel = 'حذف', onConfirm, onClose, loading }) => (
  <Modal
    open={open}
    onClose={onClose}
    title={title}
    footer={
      <>
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          انصراف
        </Button>
        <Button variant="danger" onClick={onConfirm} loading={loading}>
          {confirmLabel}
        </Button>
      </>
    }
  >
    <p className="text-[13px] text-[#526574] leading-7">{message}</p>
  </Modal>
);

export const EmptyState: React.FC<{ icon?: React.ReactNode; title: string; description?: string; action?: React.ReactNode }> = ({
  icon,
  title,
  description,
  action,
}) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-4">
    {icon && <div className="w-12 h-12 rounded-xl bg-[#F1F4F8] border border-[#0E1F2A]/8 flex items-center justify-center text-[#8395A4] mb-3">{icon}</div>}
    <div className="text-[14px] font-medium text-[#0E1F2A]">{title}</div>
    {description && <div className="text-[12px] text-[#8395A4] mt-1 max-w-sm leading-6">{description}</div>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const Spinner: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <Loader2 className={`${className} animate-spin text-[#F26422]`} />
);

/* ------------------------------ toasts ----------------------------- */

type ToastTone = 'success' | 'error' | 'info';
interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

const ToastCtx = createContext<{ toast: (message: string, tone?: ToastTone) => void }>({ toast: () => {} });

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<ToastItem[]>([]);
  const toast = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = Date.now() + Math.random();
    setItems((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 3800);
  }, []);
  return (
    <ToastCtx.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-5 left-5 z-[200] flex flex-col gap-2" dir="rtl">
        {items.map((t) => (
          <div
            key={t.id}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] shadow-[0_8px_24px_rgba(6,18,27,0.18)] border ${
              t.tone === 'success'
                ? 'bg-[#0E1F2A] text-white border-white/10'
                : t.tone === 'error'
                  ? 'bg-white text-[#B42318] border-[#B42318]/25'
                  : 'bg-white text-[#0E1F2A] border-[#0E1F2A]/12'
            }`}
          >
            {t.tone === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#F26422]" />
            ) : t.tone === 'error' ? (
              <AlertCircle className="w-4 h-4" />
            ) : (
              <Info className="w-4 h-4 text-[#526574]" />
            )}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
};

export const useToast = () => useContext(ToastCtx);

/* ------------------------------ helpers ---------------------------- */

export function getPath(obj: any, path: string): any {
  return path.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
}

export function setPath<T>(obj: T, path: string, value: any): T {
  const keys = path.split('.');
  const clone: any = Array.isArray(obj) ? [...(obj as any)] : { ...(obj as any) };
  let cursor = clone;
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    const next = cursor[k];
    cursor[k] = Array.isArray(next) ? [...next] : { ...(next || {}) };
    cursor = cursor[k];
  }
  cursor[keys[keys.length - 1]] = value;
  return clone;
}

export function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value ?? null));
}
