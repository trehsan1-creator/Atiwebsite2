import React, { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  Save,
  RotateCcw,
  ExternalLink,
  Image as ImageIcon,
  Upload,
  ChevronDown,
  X,
  FlipHorizontal2,
  Crosshair,
  SlidersHorizontal,
  Type,
  Sun,
  Moon,
  Monitor,
  Smartphone,
} from 'lucide-react';
import type { FieldDef, GroupDef, SectionDef } from './schemas';
import { Button, Field, inputCls, useToast, ConfirmDialog, Badge, getPath, setPath, clone, Toggle } from './ui';
import { api } from './api';
import { MediaPicker, uploadMediaFile } from './MediaPicker';
import { CONTENT_ICON_NAMES, CONTENT_ICONS } from '../lib/icons';
import { setSiteContentCache } from '../lib/content';
import { HARDWARE_PRODUCTS, type ProductGalleryEntry, type ProductGalleryImage } from '../lib/products';

type PickImage = (cb: (url: string) => void) => void;

/* --------------------------- field widgets -------------------------- */

const IconSelect: React.FC<{ value: string; onChange: (v: string) => void }> = ({ value, onChange }) => {
  const Preview = CONTENT_ICONS[value] || CONTENT_ICONS.MapPin;
  return (
    <div className="flex items-center gap-2">
      <span className="w-9 h-9 rounded-lg bg-[#F1F4F8] border border-[#0E1F2A]/8 flex items-center justify-center text-[#526574] shrink-0">
        <Preview className="w-4 h-4" strokeWidth={1.5} />
      </span>
      <select className={inputCls} value={value || 'MapPin'} onChange={(e) => onChange(e.target.value)}>
        {CONTENT_ICON_NAMES.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
    </div>
  );
};

const ImageField: React.FC<{ value: string; onChange: (v: string) => void; onPickImage: PickImage }> = ({ value, onChange, onPickImage }) => (
  <div className="flex items-start gap-2.5">
    <div className="w-16 h-16 rounded-lg border border-[#0E1F2A]/10 bg-[#F1F4F8] overflow-hidden flex items-center justify-center shrink-0">
      {value ? (
        <img src={value} alt="" loading="lazy" decoding="async" className="w-full h-full object-contain" />
      ) : (
        <ImageIcon className="w-5 h-5 text-[#8395A4]" />
      )}
    </div>
    <div className="flex-1 min-w-0 space-y-1.5">
      <input
        dir="ltr"
        className={`${inputCls} font-mono text-[12px]`}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder="/assets/aistudio/... یا /uploads/..."
      />
      <div className="flex items-center gap-1.5">
        <Button type="button" size="sm" onClick={() => onPickImage((url) => onChange(url))}>
          <ImageIcon className="w-3.5 h-3.5" />
          انتخاب از رسانه
        </Button>
        {value && (
          <Button type="button" size="sm" variant="ghost" onClick={() => onChange('')}>
            <X className="w-3.5 h-3.5" />
            پاک کردن
          </Button>
        )}
      </div>
    </div>
  </div>
);

const ImagesField: React.FC<{
  list: ProductGalleryImage[];
  onChange: (images: ProductGalleryImage[]) => void;
  onPickImage: PickImage;
  uploading: boolean;
  onUploadingChange: (uploading: boolean) => void;
}> = ({ list, onChange, onPickImage, uploading, onUploadingChange }) => {
  const fileInput = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const patch = (i: number, key: keyof ProductGalleryImage, value: string) => {
    onChange(list.map((image, index) => index === i ? { ...image, [key]: value } : image));
  };
  const move = (i: number, dir: number) => {
    const to = i + dir;
    if (to < 0 || to >= list.length) return;
    const next = [...list];
    const [it] = next.splice(i, 1);
    next.splice(to, 0, it);
    onChange(next);
  };

  const uploadImages = async (files: FileList | null) => {
    if (!files?.length) return;
    const pending = Array.from(files);
    onUploadingChange(true);
    const uploaded: ProductGalleryImage[] = [];
    const failed: string[] = [];
    try {
      for (const file of pending) {
        try {
          const item = await uploadMediaFile(file);
          uploaded.push({ src: item.url, alt: item.alt, caption: '' });
        } catch (error) {
          failed.push(`${file.name} — ${error instanceof Error ? error.message : 'بارگذاری ناموفق بود.'}`);
        }
      }
      if (uploaded.length) {
        onChange([...list, ...uploaded]);
        toast(`${uploaded.length.toLocaleString('fa-IR')} تصویر اضافه شد. برای انتشار، تغییرات را ذخیره کنید.`);
      }
      if (failed.length) toast(failed.join('، '), 'error');
    } finally {
      onUploadingChange(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <input ref={fileInput} type="file" aria-label="فایل‌های گالری محصول" accept="image/png,image/jpeg,image/webp,image/avif,image/gif,image/svg+xml" multiple hidden onChange={(event) => void uploadImages(event.currentTarget.files)} />
        <Button type="button" variant="primary" loading={uploading} onClick={() => fileInput.current?.click()}>
          <Upload className="h-4 w-4" />
          بارگذاری چند تصویر
        </Button>
        <Button type="button" onClick={() => onPickImage((url) => onChange([...list, { src: url }]))}>
          <ImageIcon className="h-4 w-4" />
          افزودن از کتابخانه
        </Button>
      </div>
      {list.map((img, i) => (
        <div key={i} className="rounded-xl border border-[#0E1F2A]/8 bg-[#F7F9FB] p-2.5">
          <div className="flex items-start gap-2.5">
            <div className="w-20 h-20 rounded-lg border border-[#0E1F2A]/10 bg-white overflow-hidden flex items-center justify-center shrink-0">
              {img?.src ? (
                <img src={img.src} alt="" loading="lazy" decoding="async" className="w-full h-full object-contain" />
              ) : (
                <ImageIcon className="w-5 h-5 text-[#8395A4]" />
              )}
            </div>
            <div className="flex-1 min-w-0 space-y-1.5">
              <input
                dir="ltr"
                className={`${inputCls} font-mono text-[12px]`}
                value={img?.src || ''}
                onChange={(e) => patch(i, 'src', e.target.value)}
                placeholder="/assets/aistudio/... یا /uploads/..."
              />
              <div className="flex flex-wrap items-center gap-1.5">
                <Button type="button" size="sm" onClick={() => onPickImage((url) => patch(i, 'src', url))}>
                  <ImageIcon className="w-3.5 h-3.5" />
                  انتخاب از رسانه
                </Button>
                <IconAction label="انتقال به بالا" disabled={i === 0} onClick={() => move(i, -1)}>
                  <ArrowUp className="w-3.5 h-3.5" />
                </IconAction>
                <IconAction label="انتقال به پایین" disabled={i === list.length - 1} onClick={() => move(i, 1)}>
                  <ArrowDown className="w-3.5 h-3.5" />
                </IconAction>
                <IconAction label="حذف تصویر" danger onClick={() => onChange(list.filter((_, idx) => idx !== i))}>
                  <Trash2 className="w-3.5 h-3.5" />
                </IconAction>
                <span className="text-[11px] text-[#8395A4] ms-auto tabular-nums">
                  {i === 0 ? 'تصویر اصلی' : `تصویر ${(i + 1).toLocaleString('fa-IR')}`}
                </span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
            <input
              className={inputCls}
              placeholder="متن جایگزین تصویر (alt) — برای دسترس‌پذیری و سئو"
              value={img?.alt || ''}
              onChange={(e) => patch(i, 'alt', e.target.value)}
            />
            <input
              className={inputCls}
              placeholder="عنوان زیر تصویر (اختیاری)"
              value={img?.caption || ''}
              onChange={(e) => patch(i, 'caption', e.target.value)}
            />
          </div>
        </div>
      ))}
      {list.length === 0 && <p className="text-sm text-[#526574]">در گالری خالی، عکس پیش‌فرض دستگاه نمایش داده می‌شود.</p>}
    </div>
  );
};

const KpisField: React.FC<{ value: any[]; onChange: (v: any[]) => void }> = ({ value, onChange }) => {
  const list = Array.isArray(value) ? value : [];
  const patch = (i: number, key: string, v: any) => onChange(list.map((it, idx) => (idx === i ? { ...it, [key]: v } : it)));
  return (
    <div className="space-y-2">
      {list.map((kpi, i) => (
        <div key={i} className="grid grid-cols-12 gap-2 items-center rounded-lg border border-[#0E1F2A]/8 bg-[#F7F9FB] p-2">
          <input className={`${inputCls} col-span-4`} placeholder="مقدار (مثلاً ۱۲.۷ V)" value={kpi.val || ''} onChange={(e) => patch(i, 'val', e.target.value)} />
          <input className={`${inputCls} col-span-5`} placeholder="برچسب" value={kpi.label || ''} onChange={(e) => patch(i, 'label', e.target.value)} />
          <label className="col-span-2 flex items-center gap-1.5 text-[11px] text-[#526574]">
            <input type="checkbox" className="accent-[#F26422]" checked={!!kpi.ltr} onChange={(e) => patch(i, 'ltr', e.target.checked)} />
            لاتین
          </label>
          <button type="button" aria-label="حذف" onClick={() => onChange(list.filter((_, idx) => idx !== i))} className="col-span-1 justify-self-center text-[#8395A4] hover:text-[#B42318] cursor-pointer">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
      <Button type="button" size="sm" variant="ghost" onClick={() => onChange([...list, { val: '', label: '', ltr: false }])}>
        <Plus className="w-3.5 h-3.5" />
        افزودن شاخص
      </Button>
    </div>
  );
};

const SpecsField: React.FC<{ value: any[]; onChange: (v: any[]) => void }> = ({ value, onChange }) => {
  const list = Array.isArray(value) ? value : [];
  const patch = (i: number, key: string, v: any) => onChange(list.map((it, idx) => (idx === i ? { ...it, [key]: v } : it)));
  return (
    <div className="space-y-2">
      {list.map((sp, i) => (
        <div key={i} className="grid grid-cols-12 gap-2 items-center rounded-lg border border-[#0E1F2A]/8 bg-[#F7F9FB] p-2">
          <input className={`${inputCls} col-span-4`} placeholder="عنوان (مثلاً دامنه ولتاژ)" value={sp.label || ''} onChange={(e) => patch(i, 'label', e.target.value)} />
          <input className={`${inputCls} col-span-4`} placeholder="مقدار" value={sp.value || ''} onChange={(e) => patch(i, 'value', e.target.value)} />
          <div className="col-span-3">
            <select className={inputCls} value={sp.icon || 'Zap'} onChange={(e) => patch(i, 'icon', e.target.value)}>
              {CONTENT_ICON_NAMES.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <button type="button" aria-label="حذف" onClick={() => onChange(list.filter((_, idx) => idx !== i))} className="col-span-1 justify-self-center text-[#8395A4] hover:text-[#B42318] cursor-pointer">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
      <Button type="button" size="sm" variant="ghost" onClick={() => onChange([...list, { label: '', value: '', icon: 'Zap' }])}>
        <Plus className="w-3.5 h-3.5" />
        افزودن مشخصه
      </Button>
    </div>
  );
};

const ViewportToggle: React.FC<{
  mode: 'desktop' | 'mobile';
  onChange: (next: 'desktop' | 'mobile') => void;
  hasMobileOverride?: boolean;
}> = ({ mode, onChange, hasMobileOverride = false }) => (
  <div className="inline-flex items-center rounded-lg border border-[#0E1F2A]/15 bg-white p-0.5 shrink-0">
    <button
      type="button"
      onClick={() => onChange('desktop')}
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
        mode === 'desktop' ? 'bg-[#102333] text-white' : 'text-[#526574] hover:text-[#0E1F2A]'
      }`}
    >
      <Monitor className="w-3 h-3" />
      دسکتاپ
    </button>
    <button
      type="button"
      onClick={() => onChange('mobile')}
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
        mode === 'mobile' ? 'bg-[#F26422] text-white' : 'text-[#526574] hover:text-[#0E1F2A]'
      }`}
    >
      <Smartphone className="w-3 h-3" />
      موبایل
      {hasMobileOverride && mode !== 'mobile' && (
        <span className="w-1.5 h-1.5 rounded-full bg-[#F26422]" aria-hidden="true" />
      )}
    </button>
  </div>
);

const ImageTransformEditor: React.FC<{
  item: any;
  onPatchItem: (patch: Record<string, any>) => void;
}> = ({ item, onPatchItem }) => {
  const [showGrid, setShowGrid] = useState(true);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const src = item?.image || item?.customImage || item?.closedImage || '';
  const defaultScale = item?.image ? 0.78 : 1;

  const isMob = viewport === 'mobile';
  const k = {
    scale: isMob ? 'mobileImageScale' : 'imageScale',
    rotate: isMob ? 'mobileImageRotate' : 'imageRotate',
    offsetX: isMob ? 'mobileImageOffsetX' : 'imageOffsetX',
    offsetY: isMob ? 'mobileImageOffsetY' : 'imageOffsetY',
    opacity: isMob ? 'mobileImageOpacity' : 'imageOpacity',
    flipX: isMob ? 'mobileImageFlipX' : 'imageFlipX',
    fit: isMob ? 'mobileImageFit' : 'imageFit',
  };

  const scale = typeof item?.[k.scale] === 'number' && Number.isFinite(item[k.scale]) ? item[k.scale] : defaultScale;
  const rotate = typeof item?.[k.rotate] === 'number' && Number.isFinite(item[k.rotate]) ? item[k.rotate] : 0;
  const offsetX = typeof item?.[k.offsetX] === 'number' && Number.isFinite(item[k.offsetX]) ? item[k.offsetX] : 0;
  const offsetY = typeof item?.[k.offsetY] === 'number' && Number.isFinite(item[k.offsetY]) ? item[k.offsetY] : 0;
  const opacity = typeof item?.[k.opacity] === 'number' && Number.isFinite(item[k.opacity]) ? item[k.opacity] : 1;
  const flipX = Boolean(item?.[k.flipX]);
  const fit: 'contain' | 'cover' = item?.[k.fit] === 'cover' ? 'cover' : 'contain';

  const hasMobileOverride =
    (typeof item?.mobileImageScale === 'number' && item.mobileImageScale !== defaultScale) ||
    (typeof item?.mobileImageRotate === 'number' && item.mobileImageRotate !== 0) ||
    (typeof item?.mobileImageOffsetX === 'number' && item.mobileImageOffsetX !== 0) ||
    (typeof item?.mobileImageOffsetY === 'number' && item.mobileImageOffsetY !== 0) ||
    (typeof item?.mobileImageOpacity === 'number' && item.mobileImageOpacity !== 1) ||
    Boolean(item?.mobileImageFlipX) ||
    item?.mobileImageFit === 'cover';

  const resetTransform = () =>
    onPatchItem({
      [k.scale]: defaultScale,
      [k.rotate]: 0,
      [k.offsetX]: 0,
      [k.offsetY]: 0,
      [k.opacity]: 1,
      [k.flipX]: false,
      [k.fit]: 'contain',
    });

  return (
    <div className="rounded-xl border border-[#0E1F2A]/12 bg-[#F7F9FB] p-3.5 sm:p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#0E1F2A]/8">
        <ViewportToggle mode={viewport} onChange={setViewport} hasMobileOverride={hasMobileOverride} />
        <span className="text-[11px] text-[#526574]">
          {isMob ? (
            <>فقط روی موبایل (<bdi dir="ltr">&lt; 768px</bdi>) اعمال می‌شود؛ دسکتاپ تغییر نمی‌کند.</>
          ) : (
            <>فقط روی دسکتاپ (<bdi dir="ltr">≥ 768px</bdi>) اعمال می‌شود؛ موبایل تغییر نمی‌کند.</>
          )}
        </span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-center">
        {/* Live Hero Stage Preview */}
        <div className="xl:col-span-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11.5px] font-medium text-[#526574]">
              {isMob ? 'پیش‌نمایش زنده (موبایل)' : 'پیش‌نمایش زنده (دسکتاپ)'}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowGrid((g) => !g)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                  showGrid
                    ? 'bg-[#102333] text-white border-[#102333]'
                    : 'bg-white text-[#526574] border-[#0E1F2A]/15 hover:bg-[#EFF3F7]'
                }`}
              >
                <Crosshair className="w-3 h-3" />
                شبکه راهنما
              </button>
              <button
                type="button"
                onClick={resetTransform}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-white text-[#526574] border border-[#0E1F2A]/15 hover:text-[#B42318] hover:border-[#B42318]/30 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                {isMob ? 'بازنشانی موبایل' : 'بازنشانی دسکتاپ'}
              </button>
            </div>
          </div>

          <div
            className={`relative mx-auto overflow-hidden flex items-center justify-center shadow-[inset_0_4px_18px_rgba(0,0,0,0.45)] transition-all duration-200 ${
              isMob
                ? 'w-[340px] max-w-full h-[260px] rounded-[28px] border-4 border-[#1E293B]'
                : 'w-full h-[220px] sm:h-[260px] rounded-2xl border border-white/15'
            }`}
            style={{
              background: 'linear-gradient(135deg, #1E3F52 0%, #102333 48%, #08131C 100%)',
            }}
          >
            {showGrid && (
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none opacity-35"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.14) 1px, transparent 1px)',
                  backgroundSize: '28px 28px',
                }}
              >
                <div className="absolute inset-y-0 left-1/2 w-px bg-[#F26422]/70" />
                <div className="absolute inset-x-0 top-1/2 h-px bg-[#F26422]/70" />
              </div>
            )}

            {src ? (
              <img
                src={src}
                alt={item?.imageAlt || 'پیش‌نمایش تصویر اسلاید'}
                className={`relative z-10 max-w-[90%] max-h-[90%] pointer-events-none select-none transition-transform duration-100 drop-shadow-[0_18px_36px_rgba(4,10,16,0.8)] ${
                  fit === 'cover' ? 'w-full h-full object-cover rounded-xl' : 'object-contain'
                }`}
                style={{
                  opacity,
                  transform: `translate(${offsetX * 0.6}px, ${offsetY * 0.6}px) scale(${flipX ? -scale : scale}, ${scale}) rotate(${rotate}deg)`,
                }}
              />
            ) : (
              <span className="text-xs text-slate-300">ابتدا یک تصویر برای اسلاید انتخاب کنید</span>
            )}
          </div>
        </div>

        {/* Precision Sliders */}
        <div className="xl:col-span-6 space-y-3" dir="rtl">
          {[
            { key: k.scale, label: 'سایز (مقیاس)', val: scale, min: 0.3, max: 1.8, step: 0.02, unit: '×', display: scale.toFixed(2) },
            { key: k.rotate, label: 'زاویه چرخش', val: rotate, min: -180, max: 180, step: 1, unit: '°', display: `${rotate}` },
            { key: k.offsetX, label: 'جابه‌جایی افقی (X)', val: offsetX, min: -160, max: 160, step: 1, unit: 'px', display: `${offsetX}` },
            { key: k.offsetY, label: 'جابه‌جایی عمودی (Y)', val: offsetY, min: -160, max: 160, step: 1, unit: 'px', display: `${offsetY}` },
            { key: k.opacity, label: 'شفافیت', val: opacity, min: 0.1, max: 1, step: 0.05, unit: '%', display: `${Math.round(opacity * 100)}` },
          ].map((ctrl) => (
            <div key={ctrl.key} className="space-y-1">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-medium text-[#0E1F2A]">{ctrl.label}</span>
                <bdi dir="ltr" className="font-mono text-[11.5px] font-semibold text-[#F26422] bg-white px-2 py-0.5 rounded-md border border-[#0E1F2A]/10 tabular-nums">
                  {ctrl.display}{ctrl.unit}
                </bdi>
              </div>
              <input
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={ctrl.step}
                value={ctrl.val}
                onChange={(e) => onPatchItem({ [ctrl.key]: Number(e.target.value) })}
                className="w-full accent-[#F26422] cursor-pointer h-1.5 rounded-lg bg-[#DCE3EA]"
              />
            </div>
          ))}

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#0E1F2A]/8">
            <button
              type="button"
              onClick={() => onPatchItem({ [k.flipX]: !flipX })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium border transition-colors cursor-pointer ${
                flipX
                  ? 'bg-[#F26422] text-white border-[#F26422]'
                  : 'bg-white text-[#0E1F2A] border-[#0E1F2A]/15 hover:bg-[#EFF3F7]'
              }`}
            >
              <FlipHorizontal2 className="w-3.5 h-3.5" />
              آینه‌ای افقی
            </button>

            <div className="inline-flex rounded-lg border border-[#0E1F2A]/15 bg-white p-0.5">
              {(['contain', 'cover'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onPatchItem({ [k.fit]: mode })}
                  className={`px-3 py-1 rounded-md text-[11.5px] font-medium transition-colors cursor-pointer ${
                    fit === mode ? 'bg-[#102333] text-white' : 'text-[#526574] hover:text-[#0E1F2A]'
                  }`}
                >
                  {mode === 'contain' ? 'کامل (Contain)' : 'پرکننده (Cover)'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TEXT_COLOR_PRESETS = [
  { hex: '#FFFFFF', label: 'سفید' },
  { hex: '#F26422', label: 'نارنجی برند' },
  { hex: '#102333', label: 'سرمه‌ای برند' },
  { hex: '#38BDF8', label: 'آبی روشن' },
  { hex: '#0E1F2A', label: 'تیره' },
  { hex: '#64748B', label: 'خاکستری' },
];

const hasImageTransformCustom = (t: any): boolean => {
  if (!t || typeof t !== 'object') return false;
  return (
    (typeof t.scale === 'number' && t.scale !== 1) ||
    (typeof t.rotate === 'number' && t.rotate !== 0) ||
    (typeof t.offsetX === 'number' && t.offsetX !== 0) ||
    (typeof t.offsetY === 'number' && t.offsetY !== 0) ||
    (typeof t.opacity === 'number' && t.opacity !== 1) ||
    Boolean(t.flipX) ||
    t.fit === 'cover'
  );
};

const PEYDA_WEIGHTS = [
  { value: 0, label: 'پیش‌فرض' },
  { value: 200, label: 'ExtraLight (200)' },
  { value: 300, label: 'Light (300)' },
  { value: 400, label: 'Regular (400)' },
  { value: 500, label: 'Medium (500)' },
  { value: 600, label: 'SemiBold (600)' },
  { value: 700, label: 'Bold (700)' },
  { value: 800, label: 'ExtraBold (800)' },
];

const hasTextStyleCustom = (s: any): boolean => {
  if (!s || typeof s !== 'object') return false;
  return (
    (typeof s.fontSize === 'number' && s.fontSize !== 1) ||
    (typeof s.offsetX === 'number' && s.offsetX !== 0) ||
    (typeof s.offsetY === 'number' && s.offsetY !== 0) ||
    (typeof s.fontWeight === 'number' && s.fontWeight > 0) ||
    Boolean(typeof s.color === 'string' && s.color.trim())
  );
};

const InlineImageTransformEditor: React.FC<{
  src: string;
  value: any;
  onChange: (next: Record<string, any>) => void;
}> = ({ src, value, onChange }) => {
  const [showGrid, setShowGrid] = useState(true);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const root = value && typeof value === 'object' ? value : {};
  const isMob = viewport === 'mobile';
  const t = isMob ? (root.mobile && typeof root.mobile === 'object' ? root.mobile : {}) : root;

  const scale = typeof t.scale === 'number' && Number.isFinite(t.scale) ? t.scale : 1;
  const rotate = typeof t.rotate === 'number' && Number.isFinite(t.rotate) ? t.rotate : 0;
  const offsetX = typeof t.offsetX === 'number' && Number.isFinite(t.offsetX) ? t.offsetX : 0;
  const offsetY = typeof t.offsetY === 'number' && Number.isFinite(t.offsetY) ? t.offsetY : 0;
  const opacity = typeof t.opacity === 'number' && Number.isFinite(t.opacity) ? t.opacity : 1;
  const flipX = Boolean(t.flipX);
  const fit: 'contain' | 'cover' = t.fit === 'cover' ? 'cover' : 'contain';

  const patch = (p: Record<string, any>) => {
    if (isMob) {
      onChange({ ...root, mobile: { ...t, ...p } });
    } else {
      onChange({ ...root, ...p });
    }
  };
  const reset = () => {
    const clean = { scale: 1, rotate: 0, offsetX: 0, offsetY: 0, opacity: 1, flipX: false, fit: 'contain' };
    if (isMob) {
      onChange({ ...root, mobile: clean });
    } else {
      onChange({ ...root, ...clean });
    }
  };
  const hasMobileOverride = hasImageTransformCustom(root.mobile);

  return (
    <div className="mt-2.5 rounded-xl border border-[#0E1F2A]/12 bg-[#F7F9FB] p-3.5 sm:p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#0E1F2A]/8">
        <ViewportToggle mode={viewport} onChange={setViewport} hasMobileOverride={hasMobileOverride} />
        <span className="text-[11px] text-[#526574]">
          {isMob ? (
            <>فقط روی موبایل (<bdi dir="ltr">&lt; 768px</bdi>) اعمال می‌شود؛ دسکتاپ تغییر نمی‌کند.</>
          ) : (
            <>فقط روی دسکتاپ (<bdi dir="ltr">≥ 768px</bdi>) اعمال می‌شود؛ موبایل تغییر نمی‌کند.</>
          )}
        </span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-center">
        <div className="xl:col-span-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11.5px] font-medium text-[#526574]">
              {isMob ? 'پیش‌نمایش زنده (موبایل)' : 'پیش‌نمایش زنده (دسکتاپ)'}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowGrid((g) => !g)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                  showGrid
                    ? 'bg-[#102333] text-white border-[#102333]'
                    : 'bg-white text-[#526574] border-[#0E1F2A]/15 hover:bg-[#EFF3F7]'
                }`}
              >
                <Crosshair className="w-3 h-3" />
                شبکه راهنما
              </button>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-white text-[#526574] border border-[#0E1F2A]/15 hover:text-[#B42318] hover:border-[#B42318]/30 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                {isMob ? 'بازنشانی موبایل' : 'بازنشانی دسکتاپ'}
              </button>
            </div>
          </div>

          <div
            className={`relative mx-auto overflow-hidden flex items-center justify-center shadow-[inset_0_4px_18px_rgba(0,0,0,0.45)] transition-all duration-200 ${
              isMob
                ? 'w-[340px] max-w-full h-[240px] rounded-[28px] border-4 border-[#1E293B]'
                : 'w-full h-[200px] sm:h-[230px] rounded-2xl border border-white/15'
            }`}
            style={{ background: 'linear-gradient(135deg, #1E3F52 0%, #102333 48%, #08131C 100%)' }}
          >
            {showGrid && (
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none opacity-35"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.14) 1px, transparent 1px)',
                  backgroundSize: '28px 28px',
                }}
              >
                <div className="absolute inset-y-0 left-1/2 w-px bg-[#F26422]/70" />
                <div className="absolute inset-x-0 top-1/2 h-px bg-[#F26422]/70" />
              </div>
            )}

            {src ? (
              <img
                src={src}
                alt="پیش‌نمایش زنده تصویر"
                className={`relative z-10 max-w-[90%] max-h-[90%] pointer-events-none select-none transition-transform duration-100 drop-shadow-[0_18px_36px_rgba(4,10,16,0.8)] ${
                  fit === 'cover' ? 'w-full h-full object-cover rounded-xl' : 'object-contain'
                }`}
                style={{
                  opacity,
                  transform: `translate(${offsetX * 0.6}px, ${offsetY * 0.6}px) scale(${flipX ? -scale : scale}, ${scale}) rotate(${rotate}deg)`,
                }}
              />
            ) : (
              <span className="text-xs text-slate-300">ابتدا یک تصویر انتخاب کنید</span>
            )}
          </div>
        </div>

        <div className="xl:col-span-6 space-y-3" dir="rtl">
          {[
            { key: 'scale', label: 'سایز (مقیاس)', val: scale, min: 0.3, max: 1.8, step: 0.02, unit: '×', display: scale.toFixed(2) },
            { key: 'rotate', label: 'زاویه چرخش', val: rotate, min: -180, max: 180, step: 1, unit: '°', display: `${rotate}` },
            { key: 'offsetX', label: 'جابه‌جایی افقی (X)', val: offsetX, min: -160, max: 160, step: 1, unit: 'px', display: `${offsetX}` },
            { key: 'offsetY', label: 'جابه‌جایی عمودی (Y)', val: offsetY, min: -160, max: 160, step: 1, unit: 'px', display: `${offsetY}` },
            { key: 'opacity', label: 'شفافیت', val: opacity, min: 0.1, max: 1, step: 0.05, unit: '%', display: `${Math.round(opacity * 100)}` },
          ].map((ctrl) => (
            <div key={ctrl.key} className="space-y-1">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-medium text-[#0E1F2A]">{ctrl.label}</span>
                <bdi dir="ltr" className="font-mono text-[11.5px] font-semibold text-[#F26422] bg-white px-2 py-0.5 rounded-md border border-[#0E1F2A]/10 tabular-nums">
                  {ctrl.display}{ctrl.unit}
                </bdi>
              </div>
              <input
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={ctrl.step}
                value={ctrl.val}
                onChange={(e) => patch({ [ctrl.key]: Number(e.target.value) })}
                className="w-full accent-[#F26422] cursor-pointer h-1.5 rounded-lg bg-[#DCE3EA]"
              />
            </div>
          ))}

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#0E1F2A]/8">
            <button
              type="button"
              onClick={() => patch({ flipX: !flipX })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium border transition-colors cursor-pointer ${
                flipX ? 'bg-[#F26422] text-white border-[#F26422]' : 'bg-white text-[#0E1F2A] border-[#0E1F2A]/15 hover:bg-[#EFF3F7]'
              }`}
            >
              <FlipHorizontal2 className="w-3.5 h-3.5" />
              آینه‌ای افقی
            </button>

            <div className="inline-flex rounded-lg border border-[#0E1F2A]/15 bg-white p-0.5">
              {(['contain', 'cover'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => patch({ fit: mode })}
                  className={`px-3 py-1 rounded-md text-[11.5px] font-medium transition-colors cursor-pointer ${
                    fit === mode ? 'bg-[#102333] text-white' : 'text-[#526574] hover:text-[#0E1F2A]'
                  }`}
                >
                  {mode === 'contain' ? 'کامل (Contain)' : 'پرکننده (Cover)'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TextStyleEditor: React.FC<{
  text: string;
  value: any;
  onChange: (next: Record<string, any>) => void;
}> = ({ text, value, onChange }) => {
  const [showGrid, setShowGrid] = useState(true);
  const [darkBg, setDarkBg] = useState(true);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const root = value && typeof value === 'object' ? value : {};
  const isMob = viewport === 'mobile';
  const s = isMob ? (root.mobile && typeof root.mobile === 'object' ? root.mobile : {}) : root;

  const fontSize = typeof s.fontSize === 'number' && Number.isFinite(s.fontSize) ? s.fontSize : 1;
  const offsetX = typeof s.offsetX === 'number' && Number.isFinite(s.offsetX) ? s.offsetX : 0;
  const offsetY = typeof s.offsetY === 'number' && Number.isFinite(s.offsetY) ? s.offsetY : 0;
  const color = typeof s.color === 'string' ? s.color : '';
  const fontWeight = typeof s.fontWeight === 'number' && Number.isFinite(s.fontWeight) ? s.fontWeight : 0;

  const patch = (p: Record<string, any>) => {
    if (isMob) {
      onChange({ ...root, mobile: { ...s, ...p } });
    } else {
      onChange({ ...root, ...p });
    }
  };
  const reset = () => {
    const clean = { fontSize: 1, offsetX: 0, offsetY: 0, color: '', fontWeight: 0 };
    if (isMob) {
      onChange({ ...root, mobile: clean });
    } else {
      onChange({ ...root, ...clean });
    }
  };
  const hasMobileOverride = hasTextStyleCustom(root.mobile);

  return (
    <div className="mt-2 rounded-xl border border-[#0E1F2A]/12 bg-[#F7F9FB] p-3.5 sm:p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#0E1F2A]/8">
        <ViewportToggle mode={viewport} onChange={setViewport} hasMobileOverride={hasMobileOverride} />
        <span className="text-[11px] text-[#526574]">
          {isMob ? (
            <>فقط روی موبایل (<bdi dir="ltr">&lt; 768px</bdi>) اعمال می‌شود؛ دسکتاپ تغییر نمی‌کند.</>
          ) : (
            <>فقط روی دسکتاپ (<bdi dir="ltr">≥ 768px</bdi>) اعمال می‌شود؛ موبایل تغییر نمی‌کند.</>
          )}
        </span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-center">
        <div className="xl:col-span-6">
          <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
            <span className="text-[11.5px] font-medium text-[#526574]">
              {isMob ? 'پیش‌نمایش زنده (موبایل)' : 'پیش‌نمایش زنده (دسکتاپ)'}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setDarkBg((d) => !d)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-white text-[#526574] border border-[#0E1F2A]/15 hover:bg-[#EFF3F7] transition-colors cursor-pointer"
                title="تغییر رنگ پس‌زمینه پیش‌نمایش"
              >
                {darkBg ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
                {darkBg ? 'روشن' : 'تیره'}
              </button>
              <button
                type="button"
                onClick={() => setShowGrid((g) => !g)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                  showGrid
                    ? 'bg-[#102333] text-white border-[#102333]'
                    : 'bg-white text-[#526574] border-[#0E1F2A]/15 hover:bg-[#EFF3F7]'
                }`}
              >
                <Crosshair className="w-3 h-3" />
                شبکه
              </button>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-white text-[#526574] border border-[#0E1F2A]/15 hover:text-[#B42318] hover:border-[#B42318]/30 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                {isMob ? 'بازنشانی موبایل' : 'بازنشانی دسکتاپ'}
              </button>
            </div>
          </div>

          <div
            dir="rtl"
            className={`relative mx-auto overflow-hidden flex items-center justify-start px-5 py-4 text-right shadow-[inset_0_4px_14px_rgba(0,0,0,0.2)] transition-all duration-200 ${
              isMob
                ? `w-[360px] max-w-full min-h-[120px] rounded-[24px] border-4 border-[#1E293B] ${darkBg ? '' : 'bg-[#EFF2F6]'}`
                : `w-full min-h-[140px] sm:min-h-[160px] rounded-2xl border ${darkBg ? 'border-white/15' : 'border-[#0E1F2A]/12 bg-[#EFF2F6]'}`
            }`}
            style={
              darkBg
                ? { background: 'linear-gradient(135deg, #1E3F52 0%, #102333 48%, #08131C 100%)' }
                : undefined
            }
          >
            {showGrid && (
              <div
                aria-hidden="true"
                className={`absolute inset-0 pointer-events-none ${darkBg ? 'opacity-35' : 'opacity-50'}`}
                style={{
                  backgroundImage: darkBg
                    ? 'linear-gradient(to right, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.14) 1px, transparent 1px)'
                    : 'linear-gradient(to right, rgba(16,35,51,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(16,35,51,0.1) 1px, transparent 1px)',
                  backgroundSize: '24px 24px',
                }}
              >
                <div className="absolute inset-y-0 left-1/2 w-px bg-[#F26422]/60" />
                <div className="absolute inset-x-0 top-1/2 h-px bg-[#F26422]/60" />
              </div>
            )}

            <span
              className="relative z-10 leading-snug break-words max-w-full transition-all duration-100 text-right"
              style={{
                fontFamily: "'Peyda', system-ui, sans-serif",
                fontWeight: fontWeight || 600,
                fontSize: `${(isMob ? 12.5 : 15) * fontSize}px`,
                transform: `translate(${offsetX * 0.6}px, ${offsetY * 0.6}px)`,
                color: color || (darkBg ? '#FFFFFF' : '#102333'),
              }}
            >
              {text?.trim() || 'متن نمونه برای پیش‌نمایش'}
            </span>
          </div>
        </div>

        <div className="xl:col-span-6 space-y-3" dir="rtl">
          {[
            { key: 'fontSize', label: 'اندازه فونت (مقیاس)', val: fontSize, min: 0.7, max: 2.2, step: 0.05, unit: '×', display: fontSize.toFixed(2) },
            { key: 'offsetX', label: 'جابه‌جایی افقی (X)', val: offsetX, min: -120, max: 120, step: 1, unit: 'px', display: `${offsetX}` },
            { key: 'offsetY', label: 'جابه‌جایی عمودی (Y)', val: offsetY, min: -120, max: 120, step: 1, unit: 'px', display: `${offsetY}` },
          ].map((ctrl) => (
            <div key={ctrl.key} className="space-y-1">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-medium text-[#0E1F2A]">{ctrl.label}</span>
                <bdi dir="ltr" className="font-mono text-[11.5px] font-semibold text-[#F26422] bg-white px-2 py-0.5 rounded-md border border-[#0E1F2A]/10 tabular-nums">
                  {ctrl.display}{ctrl.unit}
                </bdi>
              </div>
              <input
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={ctrl.step}
                value={ctrl.val}
                onChange={(e) => patch({ [ctrl.key]: Number(e.target.value) })}
                className="w-full accent-[#F26422] cursor-pointer h-1.5 rounded-lg bg-[#DCE3EA]"
              />
            </div>
          ))}

          <div className="space-y-1.5 pt-2 border-t border-[#0E1F2A]/8">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-medium text-[#0E1F2A]">وزن فونت پیدا (Peyda)</span>
              <span className="text-[11px] font-mono text-[#526574]">
                {fontWeight ? `${fontWeight}` : 'پیش‌فرض'}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PEYDA_WEIGHTS.map((w) => (
                <button
                  key={w.value}
                  type="button"
                  onClick={() => patch({ fontWeight: w.value })}
                  className={`px-2 py-1 rounded-md text-[11px] border transition-colors cursor-pointer ${
                    fontWeight === w.value
                      ? 'bg-[#102333] text-white border-[#102333]'
                      : 'bg-white text-[#526574] border-[#0E1F2A]/12 hover:bg-[#EFF3F7]'
                  }`}
                  style={w.value > 0 ? { fontFamily: "'Peyda', sans-serif", fontWeight: w.value } : undefined}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-[#0E1F2A]/8">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-medium text-[#0E1F2A]">رنگ متن</span>
              {color && (
                <button
                  type="button"
                  onClick={() => patch({ color: '' })}
                  className="text-[11px] text-[#526574] hover:text-[#B42318] cursor-pointer"
                >
                  رنگ پیش‌فرض
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="color"
                value={color && /^#[0-9a-fA-F]{6}$/.test(color) ? color : '#F26422'}
                onChange={(e) => patch({ color: e.target.value })}
                aria-label="انتخاب رنگ متن"
                className="w-8 h-8 rounded-lg border border-[#0E1F2A]/15 bg-white p-0.5 cursor-pointer shrink-0"
              />
              <input
                type="text"
                dir="ltr"
                value={color}
                placeholder="#F26422"
                onChange={(e) => patch({ color: e.target.value })}
                className="w-24 rounded-lg border border-[#0E1F2A]/15 bg-white px-2 py-1 text-[11.5px] font-mono text-[#0E1F2A] focus:outline-none focus:border-[#F26422]"
              />
              <div className="flex items-center gap-1.5">
                {TEXT_COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.hex}
                    type="button"
                    title={preset.label}
                    onClick={() => patch({ color: preset.hex })}
                    className={`w-6 h-6 rounded-full border transition-transform hover:scale-110 cursor-pointer ${
                      color.toUpperCase() === preset.hex ? 'ring-2 ring-[#F26422] ring-offset-1 border-white' : 'border-[#0E1F2A]/20'
                    }`}
                    style={{ backgroundColor: preset.hex }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const NavbarScaleEditor: React.FC<{
  item: any;
  onPatchItem: (patch: Record<string, any>) => void;
}> = ({ item, onPatchItem }) => {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const isMob = viewport === 'mobile';
  const key = isMob ? 'mobileScale' : 'scale';
  const val = typeof item?.[key] === 'number' && Number.isFinite(item[key]) ? item[key] : 1;
  const hasMobileOverride = typeof item?.mobileScale === 'number' && item.mobileScale !== 1;

  return (
    <div className="rounded-xl border border-[#0E1F2A]/12 bg-[#F7F9FB] p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#0E1F2A]/8">
        <ViewportToggle mode={viewport} onChange={setViewport} hasMobileOverride={hasMobileOverride} />
        <button
          type="button"
          onClick={() => onPatchItem({ [key]: 1 })}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-white text-[#526574] border border-[#0E1F2A]/15 hover:text-[#B42318] hover:border-[#B42318]/30 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          {isMob ? 'بازنشانی موبایل' : 'بازنشانی دسکتاپ'}
        </button>
      </div>

      {/* Live Mini Navbar Capsule Preview */}
      <div
        className="w-full min-h-[84px] rounded-2xl flex items-center justify-center p-4 overflow-hidden border border-white/15"
        style={{ background: 'linear-gradient(135deg, #1E3F52 0%, #102333 48%, #08131C 100%)' }}
      >
        <div
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-black/25 backdrop-blur-md border border-white/10 text-white text-[12px] font-bold transition-transform duration-150"
          style={{ transform: `scale(${val})` }}
          dir="rtl"
        >
          {['خانه', 'سخت‌افزار', 'نرم‌افزار', 'شرکت', 'تماس'].map((label, idx) => (
            <span
              key={label}
              className={`relative px-2 py-0.5 whitespace-nowrap ${idx === 0 ? 'text-white' : 'text-slate-300'}`}
            >
              {label}
              {idx === 0 && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 h-[3px] rounded-full bg-[#F26422] shadow-[0_0_8px_#F26422]" />
              )}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-1.5" dir="rtl">
        <div className="flex items-center justify-between text-[12px]">
          <span className="font-medium text-[#0E1F2A]">
            {isMob ? 'سایز نوبار موبایل' : 'سایز نوبار دسکتاپ'}
          </span>
          <bdi dir="ltr" className="font-mono text-[11.5px] font-semibold text-[#F26422] bg-white px-2 py-0.5 rounded-md border border-[#0E1F2A]/10 tabular-nums">
            {val.toFixed(2)}×
          </bdi>
        </div>
        <input
          type="range"
          min={0.75}
          max={1.4}
          step={0.02}
          value={val}
          onChange={(e) => onPatchItem({ [key]: Number(e.target.value) })}
          className="w-full accent-[#F26422] cursor-pointer h-1.5 rounded-lg bg-[#DCE3EA]"
        />
      </div>
    </div>
  );
};

const FieldRenderer: React.FC<{
  field: FieldDef;
  value: any;
  onChange: (v: any) => void;
  onPickImage: PickImage;
  item?: any;
  onPatchItem?: (patch: Record<string, any>) => void;
  hasSiblingTransform?: boolean;
}> = ({ field, value, onChange, onPickImage, item, onPatchItem, hasSiblingTransform = false }) => {
  const [showTransform, setShowTransform] = useState(false);
  const [showTextStyle, setShowTextStyle] = useState(false);
  const transformKey = `${field.key}Transform`;
  const styleKey = `${field.key}Style`;
  const currentTransform = item?.[transformKey];
  const currentTextStyle = item?.[styleKey];
  const transformActive = hasImageTransformCustom(currentTransform);
  const textStyleActive = hasTextStyleCustom(currentTextStyle);

  switch (field.type) {
    case 'textarea':
      return (
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[12px] font-medium text-[#0E1F2A]">{field.label}</span>
            {onPatchItem && (
              <button
                type="button"
                onClick={() => setShowTextStyle((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium border transition-colors cursor-pointer ${
                  showTextStyle || textStyleActive
                    ? 'bg-[#F26422]/10 text-[#F26422] border-[#F26422]/30'
                    : 'bg-white text-[#526574] border-[#0E1F2A]/12 hover:bg-[#EFF3F7]'
                }`}
              >
                <Type className="w-3 h-3" />
                تنظیمات متن
              </button>
            )}
          </div>
          <textarea rows={3} className={`${inputCls} leading-6`} value={value || ''} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />
          {field.hint && <p className="mt-1 text-[11px] text-[#8395A4] leading-5">{field.hint}</p>}
          {showTextStyle && onPatchItem && (
            <TextStyleEditor
              text={String(value || '')}
              value={currentTextStyle}
              onChange={(next) => onPatchItem({ [styleKey]: next })}
            />
          )}
        </div>
      );
    case 'icon':
      return (
        <Field label={field.label} hint={field.hint}>
          <IconSelect value={value || ''} onChange={onChange} />
        </Field>
      );
    case 'image':
      return (
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[12px] font-medium text-[#0E1F2A]">{field.label}</span>
            {onPatchItem && !hasSiblingTransform && (
              <button
                type="button"
                onClick={() => setShowTransform((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium border transition-colors cursor-pointer ${
                  showTransform || transformActive
                    ? 'bg-[#F26422]/10 text-[#F26422] border-[#F26422]/30'
                    : 'bg-white text-[#526574] border-[#0E1F2A]/12 hover:bg-[#EFF3F7]'
                }`}
              >
                <SlidersHorizontal className="w-3 h-3" />
                تنظیمات نمایش
              </button>
            )}
          </div>
          <ImageField value={value || ''} onChange={onChange} onPickImage={onPickImage} />
          {field.hint && <p className="mt-1 text-[11px] text-[#8395A4] leading-5">{field.hint}</p>}
          {showTransform && onPatchItem && !hasSiblingTransform && (
            <InlineImageTransformEditor
              src={String(value || '')}
              value={currentTransform}
              onChange={(next) => onPatchItem({ [transformKey]: next })}
            />
          )}
        </div>
      );
    case 'image-transform':
      return (
        <Field label={field.label} hint={field.hint}>
          <ImageTransformEditor
            item={item || {}}
            onPatchItem={(patch) => onPatchItem?.(patch)}
          />
        </Field>
      );
    case 'text-style': {
      const previewText = (field.previewKeys || [])
        .map((k) => String(item?.[k] || '').trim())
        .filter(Boolean)
        .join(' ');
      return (
        <Field label={field.label} hint={field.hint}>
          <TextStyleEditor
            text={previewText}
            value={value}
            onChange={onChange}
          />
        </Field>
      );
    }
    case 'navbar-scale': {
      return (
        <Field label={field.label} hint={field.hint}>
          <NavbarScaleEditor
            item={item || {}}
            onPatchItem={(patch) => onPatchItem?.(patch)}
          />
        </Field>
      );
    }
    case 'select':
      return (
        <Field label={field.label} hint={field.hint}>
          <select className={inputCls} value={value || field.options?.[0]?.value || ''} onChange={(e) => onChange(e.target.value)}>
            {(field.options || []).map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </Field>
      );
    case 'tags':
      return (
        <Field label={field.label} hint={field.hint}>
          <input
            className={inputCls}
            value={Array.isArray(value) ? value.join('، ') : ''}
            placeholder={field.placeholder}
            onChange={(e) =>
              onChange(
                e.target.value
                  .split(/[،,]/)
                  .map((s) => s.trim())
                  .filter(Boolean)
              )
            }
          />
        </Field>
      );
    case 'kpis':
      return (
        <div>
          <span className="block text-[12px] font-medium text-[#0E1F2A] mb-1.5">{field.label}</span>
          <KpisField value={value} onChange={onChange} />
        </div>
      );
    case 'specs':
      return (
        <div>
          <span className="block text-[12px] font-medium text-[#0E1F2A] mb-1.5">{field.label}</span>
          <SpecsField value={value} onChange={onChange} />
        </div>
      );
    case 'toggle':
      return (
        <Field label={field.label} hint={field.hint}>
          <Toggle checked={!!value} onChange={onChange} label={field.label} />
        </Field>
      );
    default:
      return (
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[12px] font-medium text-[#0E1F2A]">{field.label}</span>
            {onPatchItem && !field.readOnly && (
              <button
                type="button"
                onClick={() => setShowTextStyle((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium border transition-colors cursor-pointer ${
                  showTextStyle || textStyleActive
                    ? 'bg-[#F26422]/10 text-[#F26422] border-[#F26422]/30'
                    : 'bg-white text-[#526574] border-[#0E1F2A]/12 hover:bg-[#EFF3F7]'
                }`}
              >
                <Type className="w-3 h-3" />
                تنظیمات متن
              </button>
            )}
          </div>
          <input
            className={`${inputCls} ${field.readOnly ? 'bg-[#F1F4F8] text-[#526574]' : ''}`}
            value={value ?? ''}
            readOnly={field.readOnly}
            placeholder={field.placeholder}
            onChange={(e) => onChange(e.target.value)}
          />
          {field.hint && <p className="mt-1 text-[11px] text-[#8395A4] leading-5">{field.hint}</p>}
          {showTextStyle && onPatchItem && !field.readOnly && (
            <TextStyleEditor
              text={String(value ?? '')}
              value={currentTextStyle}
              onChange={(next) => onPatchItem({ [styleKey]: next })}
            />
          )}
        </div>
      );
  }
};

/* --------------------------- section editor ------------------------- */

function emptyItem(fields: FieldDef[], template?: any): any {
  const item: any = {};
  if (template && typeof template === 'object' && 'id' in template) {
    item.id = 'new-' + Math.random().toString(36).slice(2, 8);
  }
  for (const f of fields) {
    switch (f.type) {
      case 'icon':
        item[f.key] = 'MapPin';
        break;
      case 'select':
        item[f.key] = f.options?.[0]?.value || '';
        break;
      case 'tags':
        item[f.key] = [];
        break;
      case 'kpis':
        item[f.key] = [
          { val: '', label: '', ltr: false },
          { val: '', label: '', ltr: false },
          { val: '', label: '', ltr: false },
        ];
        break;
      case 'specs':
        item[f.key] = [
          { label: '', value: '', icon: 'Zap' },
          { label: '', value: '', icon: 'Cpu' },
          { label: '', value: '', icon: 'ShieldCheck' },
          { label: '', value: '', icon: 'Radio' },
        ];
        break;
      case 'image-transform':
        break;
      case 'toggle':
        item[f.key] = false;
        break;
      default:
        item[f.key] = '';
    }
  }
  return item;
}

const SectionEditor: React.FC<{
  section: SectionDef;
  draft: any;
  onUpdate: (path: string, value: any) => void;
  onPickImage: PickImage;
  uploading: boolean;
  onUploadingChange: (uploading: boolean) => void;
}> = ({ section, draft, onUpdate, onPickImage, uploading, onUploadingChange }) => {
  const raw = getPath(draft, section.path);
  const [open, setOpen] = useState<Record<number, boolean>>({ 0: true });
  const [deleteIdx, setDeleteIdx] = useState<number | null>(null);
  const [productId, setProductId] = useState<keyof typeof HARDWARE_PRODUCTS>('fleet-acc-series');

  if (section.kind === 'product-galleries') {
    const entries: ProductGalleryEntry[] = Array.isArray(raw) ? raw : [];
    const product = HARDWARE_PRODUCTS[productId];
    const existingIndex = entries.findIndex((entry) => entry?.productId === product.id);
    const images = entries[existingIndex]?.images;

    return (
      <section className="rounded-2xl border border-[#0E1F2A]/10 bg-white p-4 sm:p-5">
        <SectionHead title={section.label} description={section.description} />
        <div className="my-4 flex flex-wrap items-end gap-3">
          <label className="min-w-[220px] flex-1 text-[13px] font-medium text-[#102333]">
            محصول
            <select className={`${inputCls} mt-1.5`} value={productId} onChange={(event) => setProductId(event.currentTarget.value as keyof typeof HARDWARE_PRODUCTS)}>
              {Object.values(HARDWARE_PRODUCTS).map(({ id, name, seriesCode }) => (
                <option key={id} value={id}>{name} — ⁦{seriesCode}⁩</option>
              ))}
            </select>
          </label>
          <a href={`/hardware/${product.id}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-[#0E1F2A]/10 px-4 py-2 text-sm text-[#102333] hover:bg-[#F4F7FA]">
            <ExternalLink size={15} aria-hidden="true" />
            مشاهدهٔ صفحهٔ محصول
          </a>
        </div>
        <ImagesField
          key={productId}
          list={Array.isArray(images) ? images : []}
          onPickImage={onPickImage}
          uploading={uploading}
          onUploadingChange={onUploadingChange}
          onChange={(nextImages) => {
            const nextEntry = { productId, productName: product.name, images: nextImages };
            const nextEntries = existingIndex < 0
              ? [...entries, nextEntry]
              : entries.map((entry, index) => index === existingIndex ? nextEntry : entry);
            onUpdate(section.path, nextEntries);
          }}
        />
      </section>
    );
  }

  /* ---------------- fields ---------------- */
  if (section.kind === 'fields') {
    const obj = raw && typeof raw === 'object' ? raw : {};
    return (
      <section className="rounded-2xl bg-white border border-[#0E1F2A]/10 p-5">
        <SectionHead title={section.label} description={section.description} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {(section.fields || []).map((f) => (
            <div key={f.key} className={f.type === 'textarea' || f.type === 'image' || f.type === 'image-transform' || f.type === 'text-style' || f.type === 'navbar-scale' || f.type === 'specs' || f.type === 'kpis' ? 'md:col-span-2' : ''}>
              <FieldRenderer
                field={f}
                value={obj[f.key]}
                item={obj}
                onChange={(v) => onUpdate(section.path, { ...obj, [f.key]: v })}
                onPatchItem={(patch) => onUpdate(section.path, { ...obj, ...patch })}
                onPickImage={onPickImage}
                hasSiblingTransform={Boolean((section.fields || []).some((sf) => sf.type === 'image-transform' && sf.key !== '__groupTransform'))}
              />
            </div>
          ))}
        </div>
      </section>
    );
  }

  /* ---------------- strings ---------------- */
  if (section.kind === 'strings') {
    const list: string[] = Array.isArray(raw) ? raw : [];
    return (
      <section className="rounded-2xl bg-white border border-[#0E1F2A]/10 p-5">
        <SectionHead title={section.label} description={section.description} count={list.length} />
        <div className="mt-4 space-y-2">
          {list.map((val, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="w-6 text-[11px] text-[#8395A4] tabular-nums text-center shrink-0">{i + 1}</span>
              <input
                className={inputCls}
                value={val}
                onChange={(e) => onUpdate(section.path, list.map((v, idx) => (idx === i ? e.target.value : v)))}
              />
              <button
                type="button"
                aria-label="حذف"
                onClick={() => onUpdate(section.path, list.filter((_, idx) => idx !== i))}
                className="p-1.5 rounded-lg text-[#8395A4] hover:text-[#B42318] hover:bg-[#B42318]/5 cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {list.length === 0 && <p className="text-[12px] text-[#8395A4]">هنوز موردی ثبت نشده است.</p>}
          <Button type="button" size="sm" variant="ghost" onClick={() => onUpdate(section.path, [...list, ''])}>
            <Plus className="w-3.5 h-3.5" />
            {section.addLabel || 'افزودن مورد'}
          </Button>
        </div>
      </section>
    );
  }

  /* ---------------- list ---------------- */
  const list: any[] = Array.isArray(raw) ? raw : [];
  const fields = section.fields || [];

  const move = (from: number, to: number) => {
    if (to < 0 || to >= list.length) return;
    const next = [...list];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onUpdate(section.path, next);
    setOpen({ [to]: true });
  };
  const duplicate = (i: number) => {
    const copy = clone(list[i]);
    if (copy && typeof copy === 'object' && 'id' in copy) copy.id = copy.id + '-copy-' + Math.random().toString(36).slice(2, 6);
    const next = [...list.slice(0, i + 1), copy, ...list.slice(i + 1)];
    onUpdate(section.path, next);
    setOpen({ [i + 1]: true });
  };
  const remove = (i: number) => {
    onUpdate(section.path, list.filter((_, idx) => idx !== i));
    setOpen({});
  };

  return (
    <section className="rounded-2xl bg-white border border-[#0E1F2A]/10 p-5">
      <SectionHead title={section.label} description={section.description} count={list.length} />
      <div className="mt-4 space-y-2.5">
        {list.map((item, i) => {
          const isOpen = !!open[i];
          const title = (section.itemTitleKey && String(item?.[section.itemTitleKey] || '').trim()) || `آیتم ${i + 1}`;
          const subtitle = section.itemSubtitleKey ? String(item?.[section.itemSubtitleKey] || '') : '';
          return (
            <div key={i} className={`rounded-xl border ${isOpen ? 'border-[#F26422]/40' : 'border-[#0E1F2A]/10'} bg-white overflow-hidden`}>
              <div className="flex items-center gap-2 px-3 py-2.5">
                <button
                  type="button"
                  onClick={() => setOpen((prev) => ({ ...prev, [i]: !prev[i] }))}
                  className="flex-1 min-w-0 flex items-center gap-2.5 text-start cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <ChevronDown className={`w-4 h-4 text-[#8395A4] transition-transform shrink-0 ${isOpen ? '' : '-rotate-90'}`} />
                  <span className="w-6 h-6 rounded-md bg-[#F1F4F8] text-[#526574] text-[11px] font-medium flex items-center justify-center shrink-0 tabular-nums">{i + 1}</span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-medium text-[#0E1F2A] truncate">{title}</span>
                    {subtitle && <span className="block text-[11px] text-[#8395A4] truncate mt-0.5">{subtitle}</span>}
                  </span>
                </button>
                <div className="flex items-center gap-0.5 shrink-0">
                  <IconAction label="انتقال به بالا" disabled={i === 0} onClick={() => move(i, i - 1)}>
                    <ArrowUp className="w-3.5 h-3.5" />
                  </IconAction>
                  <IconAction label="انتقال به پایین" disabled={i === list.length - 1} onClick={() => move(i, i + 1)}>
                    <ArrowDown className="w-3.5 h-3.5" />
                  </IconAction>
                  <IconAction label="کپی" onClick={() => duplicate(i)}>
                    <Copy className="w-3.5 h-3.5" />
                  </IconAction>
                  <IconAction label="حذف" danger onClick={() => setDeleteIdx(i)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </IconAction>
                </div>
              </div>
              {isOpen && (
                <div className="px-3 pb-4 pt-1 border-t border-[#0E1F2A]/8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                    {fields.map((f) => (
                      <div key={f.key} className={f.type === 'textarea' || f.type === 'image' || f.type === 'image-transform' || f.type === 'text-style' || f.type === 'specs' || f.type === 'kpis' ? 'md:col-span-2' : ''}>
                        <FieldRenderer
                          field={f}
                          value={item?.[f.key]}
                          item={item}
                          onChange={(v) => onUpdate(section.path, list.map((it, idx) => (idx === i ? { ...it, [f.key]: v } : it)))}
                          onPatchItem={(patch) => onUpdate(section.path, list.map((it, idx) => (idx === i ? { ...it, ...patch } : it)))}
                          onPickImage={onPickImage}
                          hasSiblingTransform={fields.some((sf) => sf.type === 'image-transform')}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {list.length === 0 && <p className="text-[12px] text-[#8395A4]">هنوز آیتمی ثبت نشده است.</p>}
        <Button
          type="button"
          size="sm"
          onClick={() => {
            const next = [...list, emptyItem(fields, list[0])];
            onUpdate(section.path, next);
            setOpen({ [next.length - 1]: true });
          }}
        >
          <Plus className="w-3.5 h-3.5" />
          {section.addLabel || 'افزودن آیتم'}
        </Button>
      </div>

      <ConfirmDialog
        open={deleteIdx !== null}
        title="حذف آیتم"
        message={
          deleteIdx !== null
            ? `آیا از حذف «${(section.itemTitleKey && String(list[deleteIdx]?.[section.itemTitleKey] || '')) || `آیتم ${deleteIdx + 1}`}» مطمئن هستید؟ این تغییر پس از ذخیره اعمال می‌شود.`
            : ''
        }
        onClose={() => setDeleteIdx(null)}
        onConfirm={() => {
          if (deleteIdx !== null) remove(deleteIdx);
          setDeleteIdx(null);
        }}
      />
    </section>
  );
};

const IconAction: React.FC<{
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}> = ({ label, onClick, disabled, danger, children }) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
    className={`p-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
      danger ? 'text-[#8395A4] hover:text-[#B42318] hover:bg-[#B42318]/5' : 'text-[#8395A4] hover:text-[#0E1F2A] hover:bg-[#0E1F2A]/5'
    }`}
  >
    {children}
  </button>
);

const SectionHead: React.FC<{ title: string; description?: string; count?: number }> = ({ title, description, count }) => (
  <div className="flex items-start justify-between gap-3">
    <div>
      <h3 className="text-[14px] font-semibold text-[#0E1F2A]">{title}</h3>
      {description && <p className="text-[12px] text-[#8395A4] mt-1 leading-6">{description}</p>}
    </div>
    {typeof count === 'number' && <Badge>{count} مورد</Badge>}
  </div>
);

/* --------------------------- main editor ---------------------------- */

export const ContentEditor: React.FC<{
  group: GroupDef;
  content: any;
  onSaved: (content: any) => void;
}> = ({ group, content, onSaved }) => {
  const [draft, setDraft] = useState<any>(() => clone(content));
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [picker, setPicker] = useState<{ open: boolean; cb: ((url: string) => void) | null }>({ open: false, cb: null });
  const { toast } = useToast();

  useEffect(() => {
    setDraft(clone(content));
    setDirty(false);
  }, [content, group.id]);

  const update = (path: string, value: any) => {
    setDraft((prev: any) => setPath(prev, path, value));
    setDirty(true);
  };

  const pickImage: PickImage = (cb) => setPicker({ open: true, cb });

  const save = async () => {
    setSaving(true);
    try {
      await api('/api/content', { method: 'PUT', body: { content: draft } });
      setSiteContentCache(draft);
      setDirty(false);
      onSaved(draft);
      toast('تغییرات با موفقیت ذخیره شد.');
    } catch (err: any) {
      toast(err?.message || 'ذخیره تغییرات ناموفق بود.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* sticky action bar */}
      <div className="sticky top-0 z-20 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 bg-[#F3F5F8]/95 backdrop-blur border-b border-[#0E1F2A]/8 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <group.icon className="w-4 h-4 text-[#F26422]" strokeWidth={1.75} />
            <h2 className="text-[15px] font-semibold text-[#0E1F2A]">{group.label}</h2>
            {dirty ? <Badge tone="amber">تغییرات ذخیره‌نشده</Badge> : <Badge tone="green">ذخیره‌شده</Badge>}
          </div>
          {group.description && <p className="text-[12px] text-[#8395A4] mt-1">{group.description}</p>}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {group.pagePath && (
            <a
              href={group.pagePath}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[10px] px-3 py-2 text-[12px] font-medium text-[#526574] hover:text-[#0E1F2A] hover:bg-[#0E1F2A]/5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              مشاهده صفحه
            </a>
          )}
          <Button
            variant="secondary"
            onClick={() => {
              setDraft(clone(content));
              setDirty(false);
              toast('تغییرات ذخیره‌نشده بازنشانی شد.', 'info');
            }}
            disabled={!dirty || saving || uploading}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            بازنشانی
          </Button>
          <Button variant="primary" onClick={save} disabled={!dirty || uploading} loading={saving}>
            <Save className="w-3.5 h-3.5" />
            ذخیره تغییرات
          </Button>
        </div>
      </div>

      {/* sections */}
      <fieldset disabled={uploading || saving} className="min-w-0 space-y-4">
        {group.sections.map((section) => (
          <SectionEditor
            key={section.path}
            section={section}
            draft={draft}
            onUpdate={update}
            onPickImage={pickImage}
            uploading={uploading}
            onUploadingChange={setUploading}
          />
        ))}
      </fieldset>

      <MediaPicker
        open={picker.open}
        onClose={() => setPicker({ open: false, cb: null })}
        onSelect={(url) => picker.cb?.(url)}
      />
    </div>
  );
};
