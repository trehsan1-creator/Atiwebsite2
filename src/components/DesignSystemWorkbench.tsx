import React, { useState } from 'react';
import {
  Sliders,
  Palette,
  Type,
  Layers,
  Code2,
  Copy,
  Check,
  RotateCcw,
  Eye,
  Compass,
  Play,
  ArrowLeft,
  MapPin,
  Monitor,
  Send,
} from 'lucide-react';
import {
  ETEMADVAM_COLOR_TOKENS,
  generateHeroNotchPath,
  generateSteppedFooterPath,
  generateReactCurveSnippet,
  HeroNotchParams,
  SteppedFooterParams,
  toPersianDigits,
} from '../utils/curveGeometry';
import { BrandLogo } from './BrandLogo';

interface DesignSystemWorkbenchProps {
  heroCurveConfig: Omit<HeroNotchParams, 'width' | 'height'>;
  setHeroCurveConfig: React.Dispatch<
    React.SetStateAction<Omit<HeroNotchParams, 'width' | 'height'>>
  >;
  footerCurveConfig: Omit<SteppedFooterParams, 'width' | 'height'>;
  setFooterCurveConfig: React.Dispatch<
    React.SetStateAction<Omit<SteppedFooterParams, 'width' | 'height'>>
  >;
  showCadOverlay: boolean;
  setShowCadOverlay: React.Dispatch<React.SetStateAction<boolean>>;
  onResetDefaults: () => void;
}

type WorkbenchTab = 'curves' | 'brand-motion' | 'colors' | 'typography' | 'components' | 'code';

export const DesignSystemWorkbench: React.FC<DesignSystemWorkbenchProps> = ({
  heroCurveConfig,
  setHeroCurveConfig,
  footerCurveConfig,
  setFooterCurveConfig,
  showCadOverlay,
  setShowCadOverlay,
  onResetDefaults,
}) => {
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('curves');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showReferenceImage, setShowReferenceImage] = useState<boolean>(false);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  // Generate zoomed-in preview paths for the CAD Studio cards
  const zoomHeroPreviewPath = generateHeroNotchPath({
    width: 560,
    height: 240,
    outerRadius: heroCurveConfig.outerRadius,
    notchWidth: heroCurveConfig.notchWidth,
    notchHeight: heroCurveConfig.notchHeight,
    notchRadius: heroCurveConfig.notchRadius,
  });

  const zoomFooterPreviewPath = generateSteppedFooterPath({
    width: 560,
    height: 150,
    outerRadius: footerCurveConfig.outerRadius,
    leftTabWidth: Math.min(220, footerCurveConfig.leftTabWidth),
    stepDropHeight: footerCurveConfig.stepDropHeight,
    sCurveWidth: footerCurveConfig.sCurveWidth,
    tension: footerCurveConfig.tension,
  });

  const fullCodeSnippet = generateReactCurveSnippet(
    { width: 1340, height: 550, ...heroCurveConfig },
    { width: 1340, height: 164, ...footerCurveConfig }
  );

  return (
    <section
      id="design-system-workbench"
      aria-label="دیزاین سیستم جامع و آزمایشگاه مهندسی منحنی‌ها"
      className="w-full max-w-[1380px] mx-auto px-4 sm:px-6 py-10"
      dir="rtl"
    >
      <div className="rounded-[32px] bg-white border border-slate-200/90 shadow-[0_24px_60px_-15px_rgba(14,31,42,0.08)] overflow-hidden">
        {/* Workbench Top Header Bar */}
        <div className="bg-[#102333] text-white px-6 sm:px-8 py-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-white/10">
          <div>
            <div className="inline-flex items-center gap-2 text-[#F26422] text-xs font-bold mb-1">
              <Compass className="w-4 h-4" />
              <span>مستندات مهندسی رابط کاربری و سیستم طراحی (Design System v2.5)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              دیزاین سیستم جامع، دارایی‌های برداری برند و آزمایشگاه منحنی‌های معکوس
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowCadOverlay((prev) => !prev)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                showCadOverlay
                  ? 'bg-[#F26422] text-white shadow-md'
                  : 'bg-white/10 hover:bg-white/15 text-slate-200 border border-white/15'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>
                {showCadOverlay
                  ? 'مخفی‌سازی خطوط راهنمای CAD روی لندینگ'
                  : 'نمایش خطوط مهندسی CAD روی لندینگ'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowReferenceImage((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-slate-200 px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{showReferenceImage ? 'بستن تصویر مرجع' : 'مقایسه با تصویر مرجع اصلی'}</span>
            </button>

            <button
              type="button"
              onClick={onResetDefaults}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-slate-300 px-3 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>بازنشانی دقیق</span>
            </button>
          </div>
        </div>

        {/* Optional Side-by-Side Original Image Reference Drawer */}
        {showReferenceImage && (
          <div className="bg-slate-900/95 text-white px-6 py-5 border-b border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-[#F26422]">
                تصویر مرجع ارسالی شما (برای بررسی تطابق ۱۰۰٪ منحنی‌ها، پالت رنگ و چیدمان)
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                /assets/aistudio/image_db23a23e.webp
              </span>
            </div>
            <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#EFF2F6] max-h-[420px] flex items-center justify-center p-2">
              <img
                src="/assets/aistudio/image_db23a23e.webp"
                alt="تصویر مرجع اصلی اعتمادوام"
                referrerPolicy="no-referrer"
                className="max-h-[395px] w-auto object-contain rounded-xl"
              />
            </div>
          </div>
        )}

        {/* Workbench Navigation Tabs */}
        <div
          className="flex items-center gap-2 px-6 sm:px-8 py-3.5 bg-slate-50 border-b border-slate-200 overflow-x-auto"
          role="tablist"
          aria-label="بخش‌های دیزاین سیستم"
        >
          {[
            { id: 'curves', label: '۱. مهندسی منحنی‌ها (Curves & Notches)', icon: Sliders },
            { id: 'brand-motion', label: '۲. لوگو، نقشه برداری و انیمیشن‌ها', icon: Compass },
            { id: 'colors', label: '۳. پالت رنگ و گرادینت‌ها', icon: Palette },
            { id: 'typography', label: '۴. تایپوگرافی و مقیاس فونت', icon: Type },
            { id: 'components', label: '۵. کاتالوگ کامپوننت‌ها', icon: Layers },
            { id: 'code', label: '۶. کدهای آماده (SVG / React / CSS)', icon: Code2 },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id as WorkbenchTab)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-[#102333] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 text-[#F26422]" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB CONTENT 1: INTERACTIVE CURVE & FILLET GEOMETRY LAB */}
        {activeTab === 'curves' && (
          <div className="p-6 sm:p-8 space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Right Column: Interactive Sliders for Hero Cutout & Stepped Footer */}
              <div className="lg:col-span-5 space-y-6 bg-slate-50 rounded-2xl p-5 border border-slate-200/80">
                <div>
                  <h3 className="text-base font-extrabold text-[#0E1F2A] mb-1">
                    پارامترهای منحنی برش لوگو در هیرو (Top-Right Inverted Notch)
                  </h3>
                  <p className="text-xs text-slate-500">
                    تغییر این مقادیر به صورت زنده منحنی لندینگ بالا و دیاگرام مهندسی روبرو را بروزرسانی می‌کند.
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Slider 1: Outer Radius */}
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <label htmlFor="slider-outer-r" className="text-slate-700">
                        شعاع گوشه‌های بیرونی کانتینر (Outer Radius R)
                      </label>
                      <span className="font-mono text-[#F26422]">
                        {heroCurveConfig.outerRadius}px
                      </span>
                    </div>
                    <input
                      id="slider-outer-r"
                      type="range"
                      min={16}
                      max={56}
                      value={heroCurveConfig.outerRadius}
                      onChange={(e) =>
                        setHeroCurveConfig((prev) => ({
                          ...prev,
                          outerRadius: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-[#F26422] cursor-pointer"
                    />
                  </div>

                  {/* Slider 2: Concave Notch Radius */}
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <label htmlFor="slider-notch-r" className="text-slate-700">
                        شعاع فیلت مقعر و محدب برش (Concave Fillet Rn)
                      </label>
                      <span className="font-mono text-[#F26422]">
                        {heroCurveConfig.notchRadius}px
                      </span>
                    </div>
                    <input
                      id="slider-notch-r"
                      type="range"
                      min={14}
                      max={42}
                      value={heroCurveConfig.notchRadius}
                      onChange={(e) =>
                        setHeroCurveConfig((prev) => ({
                          ...prev,
                          notchRadius: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-[#F26422] cursor-pointer"
                    />
                  </div>

                  {/* Slider 3: Notch Width */}
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <label htmlFor="slider-notch-w" className="text-slate-700">
                        عرض فرورفتگی جایگاه لوگو (Notch Width Nw)
                      </label>
                      <span className="font-mono text-[#1E88A8]">
                        {heroCurveConfig.notchWidth}px
                      </span>
                    </div>
                    <input
                      id="slider-notch-w"
                      type="range"
                      min={170}
                      max={310}
                      value={heroCurveConfig.notchWidth}
                      onChange={(e) =>
                        setHeroCurveConfig((prev) => ({
                          ...prev,
                          notchWidth: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-[#1E88A8] cursor-pointer"
                    />
                  </div>

                  {/* Slider 4: Notch Height */}
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <label htmlFor="slider-notch-h" className="text-slate-700">
                        عمق فرورفتگی جایگاه لوگو (Notch Height Nh)
                      </label>
                      <span className="font-mono text-[#1E88A8]">
                        {heroCurveConfig.notchHeight}px
                      </span>
                    </div>
                    <input
                      id="slider-notch-h"
                      type="range"
                      min={56}
                      max={115}
                      value={heroCurveConfig.notchHeight}
                      onChange={(e) =>
                        setHeroCurveConfig((prev) => ({
                          ...prev,
                          notchHeight: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-[#1E88A8] cursor-pointer"
                    />
                  </div>
                </div>

                <hr className="border-slate-200" />

                {/* Stepped Footer S-Curve Sliders */}
                <div>
                  <h3 className="text-base font-extrabold text-[#0E1F2A] mb-1">
                    پارامترهای منحنی پله‌ای S-شکل فوتر (Stepped S-Curve Footer)
                  </h3>
                  <p className="text-xs text-slate-500 mb-3">
                    کنترل اختلاف سطح زبانه چپ فوتر و نرمی گذار بزیه مکعبی (`Cubic Bezier C`).
                  </p>

                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <label htmlFor="slider-footer-drop" className="text-slate-700">
                          ارتفاع پله فوتر (Step Drop Height)
                        </label>
                        <span className="font-mono text-[#F26422]">
                          {footerCurveConfig.stepDropHeight}px
                        </span>
                      </div>
                      <input
                        id="slider-footer-drop"
                        type="range"
                        min={0}
                        max={38}
                        value={footerCurveConfig.stepDropHeight}
                        onChange={(e) =>
                          setFooterCurveConfig((prev) => ({
                            ...prev,
                            stepDropHeight: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-[#F26422] cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <label htmlFor="slider-footer-span" className="text-slate-700">
                          طول افقی گذار منحنی S (S-Curve Transition Width)
                        </label>
                        <span className="font-mono text-[#1E88A8]">
                          {footerCurveConfig.sCurveWidth}px
                        </span>
                      </div>
                      <input
                        id="slider-footer-span"
                        type="range"
                        min={30}
                        max={120}
                        value={footerCurveConfig.sCurveWidth}
                        onChange={(e) =>
                          setFooterCurveConfig((prev) => ({
                            ...prev,
                            sCurveWidth: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-[#1E88A8] cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Left Column: Live CAD Blueprint Diagrams of Both Signature Curves */}
              <div className="lg:col-span-7 space-y-6">
                {/* CAD Card 1: Top-Right Hero Cutout Notch */}
                <div className="rounded-2xl bg-[#EFF2F6] p-5 border border-slate-200">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                      <span className="text-xs font-extrabold text-[#0E1F2A]">
                        آناتومی هندسی ۱: برش معکوس بالا-راست هیرو (۳ کمان مماس با پرچم sweep معکوس)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(zoomHeroPreviewPath, 'hero-path')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#0E1F2A] border border-slate-200 hover:border-[#F26422] cursor-pointer"
                    >
                      {copiedKey === 'hero-path' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>کپی شد</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#F26422]" />
                          <span>کپی SVG Path</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Interactive CAD SVG Viewport */}
                  <div className="relative rounded-xl bg-[#E4E9F0] p-4 overflow-hidden flex items-center justify-center">
                    <svg viewBox="0 0 560 240" className="w-full h-auto max-h-[230px]">
                      <defs>
                        <pattern id="cadGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                          <path
                            d="M 20 0 L 0 0 0 20"
                            fill="none"
                            stroke="#CBD5E1"
                            strokeWidth="0.7"
                          />
                        </pattern>
                      </defs>
                      <rect width="560" height="240" fill="url(#cadGrid)" />

                      {/* Rendered Hero Path */}
                      <path
                        d={zoomHeroPreviewPath}
                        fill="#0E1F2A"
                        stroke="#F26422"
                        strokeWidth="2"
                      />

                      {/* Osculating Circles showing Convex (Blue) vs Concave (Orange) Radii */}
                      {(() => {
                        const xStart = 560 - heroCurveConfig.notchWidth;
                        const rn = Math.min(
                          heroCurveConfig.notchRadius,
                          Math.floor(heroCurveConfig.notchHeight / 2)
                        );
                        const nh = heroCurveConfig.notchHeight;
                        return (
                          <g>
                            {/* Circle 1: Convex Entry */}
                            <circle
                              cx={xStart - rn}
                              cy={rn}
                              r={rn}
                              fill="rgba(56, 189, 248, 0.15)"
                              stroke="#38BDF8"
                              strokeWidth="1.5"
                              strokeDasharray="3 3"
                            />
                            {/* Circle 2: CONCAVE Inner Fillet (sweep=0) */}
                            <circle
                              cx={xStart + rn}
                              cy={nh - rn}
                              r={rn}
                              fill="rgba(242, 100, 34, 0.22)"
                              stroke="#F26422"
                              strokeWidth="2"
                              strokeDasharray="4 2"
                            />
                            {/* Circle 3: Convex Exit */}
                            <circle
                              cx={560 - rn}
                              cy={nh + rn}
                              r={rn}
                              fill="rgba(56, 189, 248, 0.15)"
                              stroke="#38BDF8"
                              strokeWidth="1.5"
                              strokeDasharray="3 3"
                            />
                            {/* Labels */}
                            <text
                              x={xStart - rn - 85}
                              y={rn + 15}
                              fill="#38BDF8"
                              fontSize="11"
                              fontFamily="JetBrains Mono"
                            >
                              1. Convex (sweep=1)
                            </text>
                            <text
                              x={xStart - 135}
                              y={nh - 4}
                              fill="#F26422"
                              fontSize="11"
                              fontWeight="bold"
                              fontFamily="JetBrains Mono"
                            >
                              2. Concave (sweep=0, R={rn})
                            </text>
                          </g>
                        );
                      })()}
                    </svg>

                    {/* Brand Logo preview positioned in the CAD cutout */}
                    <div className="absolute top-5 right-7 pointer-events-none scale-90 origin-top-right">
                      <BrandLogo variant="dark" size="sm" />
                    </div>
                  </div>
                </div>

                {/* CAD Card 2: Stepped Footer S-Curve */}
                <div className="rounded-2xl bg-[#EFF2F6] p-5 border border-slate-200">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-extrabold text-[#0E1F2A]">
                      آناتومی هندسی ۲: منحنی پله‌ای S-شکل فوتر (تغییر ارتفاع نرم با بزیه مکعبی)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(zoomFooterPreviewPath, 'footer-path')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#0E1F2A] border border-slate-200 hover:border-[#F26422] cursor-pointer"
                    >
                      {copiedKey === 'footer-path' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>کپی شد</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#F26422]" />
                          <span>کپی SVG Path</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="rounded-xl bg-[#E4E9F0] p-4 overflow-hidden">
                    <svg viewBox="0 0 560 150" className="w-full h-auto max-h-[145px]">
                      <rect width="560" height="150" fill="url(#cadGrid)" />
                      <path
                        d={zoomFooterPreviewPath}
                        fill="#0C1B24"
                        stroke="#38BDF8"
                        strokeWidth="2"
                      />
                      {/* S-Curve Bezier Handles visualization */}
                      {(() => {
                        const tabW = Math.min(220, footerCurveConfig.leftTabWidth);
                        const drop = footerCurveConfig.stepDropHeight;
                        const span = footerCurveConfig.sCurveWidth;
                        const cp1x = tabW + span * footerCurveConfig.tension;
                        const cp2x = tabW + span * (1 - footerCurveConfig.tension);
                        return (
                          <g>
                            <line
                              x1={tabW}
                              y1={0}
                              x2={cp1x}
                              y2={0}
                              stroke="#F26422"
                              strokeWidth="1.5"
                            />
                            <line
                              x1={tabW + span}
                              y1={drop}
                              x2={cp2x}
                              y2={drop}
                              stroke="#F26422"
                              strokeWidth="1.5"
                            />
                            <circle cx={tabW} cy={0} r="4" fill="#38BDF8" />
                            <circle cx={cp1x} cy={0} r="3.5" fill="#F26422" />
                            <circle cx={cp2x} cy={drop} r="3.5" fill="#F26422" />
                            <circle cx={tabW + span} cy={drop} r="4" fill="#38BDF8" />
                            <text
                              x={tabW - 10}
                              y={drop + 32}
                              fill="#F8FAFC"
                              fontSize="11"
                              fontFamily="JetBrains Mono"
                            >
                              C {Math.round(cp1x)} 0, {Math.round(cp2x)} {drop}, {tabW + span} {drop}
                            </text>
                          </g>
                        );
                      })()}
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB CONTENT 2: OFFICIAL BRAND SVG ASSETS, WORLD MAP & MOTION SYSTEM */}
        {activeTab === 'brand-motion' && (
          <div className="p-6 sm:p-8 space-y-8">
            {/* 3 Official Uploaded SVG Assets Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Asset 1: Official Emblem Mark (logo_f3624f9a.svg) */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-[#102333]">
                    ۱. نشان هندسی برند (Emblem Mark)
                  </span>
                  <span className="text-[11px] font-mono bg-white px-2.5 py-0.5 rounded border border-slate-200 text-slate-600">
                    234.21 × 324.76
                  </span>
                </div>
                <div className="h-44 rounded-xl bg-[#EFF2F6] border border-slate-200/80 flex items-center justify-center p-6 relative overflow-hidden">
                  <img
                    src="/assets/aistudio/logo_f3624f9a.svg"
                    alt="نشان رسمی برند اعتمادوام"
                    referrerPolicy="no-referrer"
                    className="h-28 w-auto object-contain transition-transform duration-300 hover:scale-110"
                  />
                </div>
                <div className="text-xs text-slate-600 space-y-1">
                  <div className="font-mono text-[11px] text-[#1E88A8]">
                    /assets/aistudio/logo_f3624f9a.svg
                  </div>
                  <p>
                    رنگ اصلی برداری: <code className="font-mono font-bold text-[#102333]">#102333</code> · شعاع کپسولی پایه‌ها: <code className="font-mono">11.57px</code>
                  </p>
                </div>
              </div>

              {/* Asset 2: Official Persian Logotype (typography_41de26c7.svg) */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-[#102333]">
                    ۲. لوگوتایپ اختصاصی (Brand Wordmark)
                  </span>
                  <span className="text-[11px] font-mono bg-white px-2.5 py-0.5 rounded border border-slate-200 text-slate-600">
                    497.03 × 166.91
                  </span>
                </div>
                <div className="h-44 rounded-xl bg-[#EFF2F6] border border-slate-200/80 flex items-center justify-center p-6 relative overflow-hidden">
                  <img
                    src="/assets/aistudio/typography_41de26c7.svg"
                    alt="لوگوتایپ رسمی اعتمادوام"
                    referrerPolicy="no-referrer"
                    className="max-h-20 w-auto object-contain transition-transform duration-300 hover:scale-105"
                  />
                </div>
                <div className="text-xs text-slate-600 space-y-1">
                  <div className="font-mono text-[11px] text-[#1E88A8]">
                    /assets/aistudio/typography_41de26c7.svg
                  </div>
                  <p>
                    ضخامت ستون‌های عمودی: <code className="font-mono font-bold text-[#102333]">23.86px</code> · قطر نقاط دایره‌ای: <code className="font-mono">23.86px</code>
                  </p>
                </div>
              </div>

              {/* Asset 3: Official World Map Vector Backdrop (Asset_2_9ec3f5fc.svg) */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-[#102333]">
                    ۳. نقشه برداری جهان (Hero World Map)
                  </span>
                  <span className="text-[11px] font-mono bg-white px-2.5 py-0.5 rounded border border-slate-200 text-slate-600">
                    1819.2 × 982.29
                  </span>
                </div>
                <div className="h-44 rounded-xl bg-[#102333] border border-slate-800 flex items-center justify-center p-4 relative overflow-hidden">
                  <img
                    src="/assets/aistudio/Asset_2_9ec3f5fc.svg"
                    alt="نقشه برداری پس‌زمینه هیرو"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                    style={{
                      filter:
                        'invert(1) sepia(0.6) saturate(2.2) hue-rotate(165deg) brightness(1.2)',
                      opacity: 0.85,
                    }}
                  />
                </div>
                <div className="text-xs text-slate-600 space-y-1">
                  <div className="font-mono text-[11px] text-[#1E88A8]">
                    /assets/aistudio/Asset_2_9ec3f5fc.svg
                  </div>
                  <p>
                    اعمال‌شده در پس‌زمینه هیرو با فیلتر فیروزه‌ای تیره و پین‌های متحرک راداری.
                  </p>
                </div>
              </div>
            </div>

            {/* Motion & Micro-Interaction Tokens */}
            <div className="rounded-2xl bg-[#102333] text-white p-6 border border-slate-800">
              <h3 className="text-base font-extrabold mb-4 text-[#F26422]">
                توکن‌های حرکت و انیمیشن‌های تله‌متری (Motion & Telemetry Choreography)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                <div className="rounded-xl bg-white/8 p-4 border border-white/10">
                  <div className="font-mono text-[#38BDF8] font-bold mb-1">
                    animate-gps-pin (2.8s)
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    شناوری عمودی نرم پین‌های موقعیت‌یاب روی نقشه جهان و خودروی سه‌بعدی با منحنی <code className="font-mono">cubic-bezier(0.45,0,0.55,1)</code>.
                  </p>
                </div>
                <div className="rounded-xl bg-white/8 p-4 border border-white/10">
                  <div className="font-mono text-[#F26422] font-bold mb-1">
                    animate-radar-ring (2.4s)
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    امواج راداری هم‌مرکز در نقطه اتصال پین‌های GPS به سطح نقشه برای نمایش ارسال زنده مختصات.
                  </p>
                </div>
                <div className="rounded-xl bg-white/8 p-4 border border-white/10">
                  <div className="font-mono text-emerald-400 font-bold mb-1">
                    animate-route-flow (2.2s)
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    جریان پیوسته بسته‌های داده (`stroke-dashoffset`) روی خطوط مسیر بین قاره‌ها و نقشه GIS لپ‌تاپ.
                  </p>
                </div>
                <div className="rounded-xl bg-white/8 p-4 border border-white/10">
                  <div className="font-mono text-amber-300 font-bold mb-1">
                    3D Isometric Tilt
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    چرخش سه‌بعدی تعاملی پلتفرم ایزومتریک با حرکت ماوس (`rotateX` / `rotateZ`) روی موتور Compositor مرورگر.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB CONTENT 3: COLOR PALETTE & ATMOSPHERIC GRADIENTS */}
        {activeTab === 'colors' && (
          <div className="p-6 sm:p-8 space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {ETEMADVAM_COLOR_TOKENS.map((token) => (
                <div
                  key={token.id}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm flex flex-col justify-between"
                >
                  <div
                    className="h-28 p-4 flex flex-col justify-between"
                    style={{ backgroundColor: token.hex }}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                          token.isDark
                            ? 'bg-black/30 text-white'
                            : 'bg-white/80 text-[#0E1F2A]'
                        }`}
                      >
                        {token.hex}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(token.hex, token.id)}
                        aria-label={`کپی کد رنگ ${token.hex}`}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          token.isDark
                            ? 'bg-white/15 hover:bg-white/25 text-white'
                            : 'bg-black/10 hover:bg-black/20 text-[#0E1F2A]'
                        }`}
                      >
                        {copiedKey === token.id ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                    <span
                      className={`text-xs font-mono ${
                        token.isDark ? 'text-slate-300' : 'text-slate-700'
                      }`}
                    >
                      {token.nameEn}
                    </span>
                  </div>

                  <div className="p-4 space-y-2 text-right">
                    <div className="text-sm font-extrabold text-[#0E1F2A]">
                      {token.nameFa}
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {token.roleFa}
                    </p>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-500">
                      <span>{token.cssVar}</span>
                      <span>Contrast: {token.contrastOnWhite}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB CONTENT 4: TYPOGRAPHY & PEYDA 3D DEPTH SCALE */}
        {activeTab === 'typography' && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="rounded-2xl bg-slate-50 p-5 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="ds-text-embossed-light text-base font-extrabold text-[#0E1F2A]">
                  خانواده تایپوگرافی اختصاصی برند: فونت «پیدا» (Peyda WOFF2 Suite) + عمق سه‌بعدی
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  بارگذاری مستقیم ۵ وزن رسمی استخراج‌شده از فایل ارسالی شما (<code className="font-mono">Regular 400</code>، <code className="font-mono">Medium 500</code>، <code className="font-mono">SemiBold 600</code>، <code className="font-mono">Bold 700</code> و <code className="font-mono">ExtraBold 800/900</code>) همراه با سایه‌زنی چندلایه (Tactile 3D Depth).
                </p>
              </div>
              <div
                dir="ltr"
                className="text-xs font-mono bg-white px-3.5 py-2 rounded-xl border border-slate-200 text-[#0E1F2A] shadow-xs"
              >
                font-family: &apos;Peyda&apos;, sans-serif;
              </div>
            </div>

            {/* 5 Official Peyda WOFF2 Font Files Showcase */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {[
                {
                  weightName: 'Peyda Regular',
                  weightNum: '400',
                  file: '/fonts/Peyda-Regular.woff2',
                  weightClass: 'font-normal',
                  sample: 'مدیریت هوشمند ناوگان',
                },
                {
                  weightName: 'Peyda Medium',
                  weightNum: '500',
                  file: '/fonts/Peyda-Medium.woff2',
                  weightClass: 'font-medium',
                  sample: 'مدیریت هوشمند ناوگان',
                },
                {
                  weightName: 'Peyda SemiBold',
                  weightNum: '600',
                  file: '/fonts/Peyda-SemiBold.woff2',
                  weightClass: 'font-semibold',
                  sample: 'مدیریت هوشمند ناوگان',
                },
                {
                  weightName: 'Peyda Bold',
                  weightNum: '700',
                  file: '/fonts/Peyda-Bold.woff2',
                  weightClass: 'font-bold',
                  sample: 'مدیریت هوشمند ناوگان',
                },
                {
                  weightName: 'Peyda ExtraBold',
                  weightNum: '800 / 900',
                  file: '/fonts/Peyda-ExtraBold.woff2',
                  weightClass: 'font-extrabold',
                  sample: 'مدیریت هوشمند ناوگان',
                },
              ].map((fw) => (
                <div
                  key={fw.weightName}
                  className="ds-neumorphic-card rounded-2xl p-4 border border-white flex flex-col justify-between gap-2"
                >
                  <div dir="ltr" className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-slate-500">{fw.weightName}</span>
                    <span className="text-[#F26422] font-bold">{fw.weightNum}</span>
                  </div>
                  <div className={`ds-text-card-tactile text-base text-[#0E1F2A] ${fw.weightClass} py-1`}>
                    {fw.sample}
                  </div>
                  <div
                    dir="ltr"
                    className="text-[10px] font-mono text-[#1E88A8] truncate border-t border-slate-200/70 pt-1.5 text-left"
                  >
                    {fw.file}
                  </div>
                </div>
              ))}
            </div>

            {/* Live 3D Typographic Depth & Scale Preview */}
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl overflow-hidden bg-white">
              {[
                {
                  role: 'Display Hero 3D (H1 - Dark Surface)',
                  spec: 'Peyda ExtraBold · 44px / 1.34 · .ds-text-sculpted-dark',
                  sample: 'مدیریت هوشمند ناوگان با GPS پیشرفته',
                  className: 'ds-text-sculpted-dark text-2xl sm:text-4xl font-extrabold',
                  darkBg: true,
                },
                {
                  role: '3D Orange Telemetry Accent',
                  spec: 'Peyda ExtraBold · .ds-text-orange-3d',
                  sample: 'GPS پیشرفته · مسیر هوشمند · ژئوفنس اختصاصی',
                  className: 'ds-text-orange-3d text-xl sm:text-3xl font-extrabold',
                  darkBg: true,
                },
                {
                  role: 'Section Headline Letterpress (H2 - Light Surface)',
                  spec: 'Peyda ExtraBold · 34px / 1.3 · .ds-text-embossed-light',
                  sample: 'همه چیز تحت کنترل شماست.',
                  className: 'ds-text-embossed-light text-xl sm:text-3xl font-extrabold',
                  darkBg: false,
                },
                {
                  role: 'KPI Stat Counter 3D',
                  spec: 'Peyda ExtraBold · 28px · Tabular Numerals · .ds-kpi-number-3d',
                  sample: `${toPersianDigits('+50,000')} خودرو تحت پوشش · ${toPersianDigits('99.9%')} پایداری`,
                  className: 'ds-kpi-number-3d text-xl sm:text-2xl font-extrabold tabular-nums',
                  darkBg: true,
                },
                {
                  role: 'Section Kicker / Engraved Accent',
                  spec: 'Peyda Bold · 14px / 1.5 · .ds-text-engraved-orange',
                  sample: 'راهکار جامع مدیریت ناوگان',
                  className: 'ds-text-engraved-orange text-sm font-bold',
                  darkBg: false,
                },
                {
                  role: 'Body Prose (Peyda Medium / Regular)',
                  spec: 'Peyda Medium 500 · 15px / 2.0 · RTL Justified',
                  sample:
                    'با سامانه مدیریت ناوگان اعتمادوام، موقعیت خودروها را در لحظه مشاهده کنید، مسیرها را مدیریت کنید و با گزارش‌های دقیق، تصمیم‌های بهتری بگیرید.',
                  className: 'text-[15px] font-medium text-[#3E5262] leading-8 max-w-2xl',
                  darkBg: false,
                },
              ].map((item) => (
                <div
                  key={item.role}
                  className={`p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                    item.darkBg ? 'bg-[#0E1F2A] text-white' : 'bg-[#EFF2F6]/60'
                  }`}
                >
                  <div className="lg:w-72 shrink-0">
                    <div
                      className={`text-xs font-extrabold ${
                        item.darkBg ? 'text-white' : 'text-[#0E1F2A]'
                      }`}
                    >
                      {item.role}
                    </div>
                    <div
                      className={`text-[11px] font-mono mt-0.5 ${
                        item.darkBg ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      {item.spec}
                    </div>
                  </div>
                  <div className={item.className}>{item.sample}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB CONTENT 5: COMPREHENSIVE UI COMPONENT LIBRARY FOR ALL SITE PAGES */}
        {activeTab === 'components' && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="rounded-2xl bg-[#EFF2F6] p-5 border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="ds-text-embossed-light text-base sm:text-lg font-extrabold text-[#0E1F2A]">
                  معماری کامپوننت‌های اختصاصی بازطراحی ۵ صفحه آتی‌فرزام (MyFarzam)
                </h3>
                <p className="text-xs text-[#526574] mt-1">
                  طراحی‌شده دقیقاً بر اساس محتوای ۵ صفحه وب‌سایت مرجع (خانه، سخت‌افزار، نرم‌افزار، شرکت و تماس) با هندسه منحنی‌های معکوس و عمق سه‌بعدی نئومورفیک.
                </p>
              </div>
              <span className="px-3.5 py-1.5 rounded-xl bg-[#0E1F2A] text-[#38BDF8] font-mono text-xs font-bold shrink-0">
                5 Reference Pages · Exact Content
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Component Spec 1: Curved-Notch Hardware Product Card */}
              <div className="rounded-2xl bg-[#ECEFF4] p-6 border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-[#0E1F2A]">
                    ۱. کارت کلاس سخت‌افزاری با برش مقعر (Curved-Notch Hardware Card)
                  </span>
                  <span className="text-[11px] font-mono text-[#F26422] font-bold">
                    صفحه سخت‌افزار (AF_PRODUCTS)
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  دارای استیج سرمه‌ای با برش منحنی معکوس بالا-چپ (`sweep=0`) برای کد مهندسی کلاس (`AF-HW-01` تا `03`)، دیاگرام ایزومتریک برد و سنسورها، جدول مشخصات فرورفته (`.ds-recessed-well`) و دکمه استعلام قیمت مستقیم.
                </p>
                <div className="ds-neumorphic-card rounded-[22px] p-4 border border-white flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-[#F26422] block">
                      AF-HW-01 · Fleet ACC Series
                    </span>
                    <span className="text-xs font-extrabold text-[#0E1F2A] block mt-0.5">
                      ردیاب سازمانی ناوگان با تشخیص سوئیچ (ACC)
                    </span>
                    <span className="text-[11px] text-slate-500">
                      مختصات زنده، سرعت، زاویه + وضعیت روشن/خاموش موتور
                    </span>
                  </div>
                  <span className="px-3 py-1.5 rounded-full bg-[#0E1F2A] text-white text-[11px] font-bold shrink-0">
                    استعلام قیمت
                  </span>
                </div>
              </div>

              {/* Component Spec 2: Live Telemetry & 4-Tab Software Architecture */}
              <div className="rounded-2xl bg-[#0E1F2A] text-white p-6 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-white">
                    ۲. شبیه‌ساز تله‌متری زنده و معماری ۴ تب نرم‌افزار MyFarzam
                  </span>
                  <span className="text-[11px] font-mono text-[#38BDF8] font-bold">
                    صفحه نرم‌افزار (software.html)
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  نمایش زنده ۳ واحد ناوگان مرجع (کامیون یخچال‌دار، کشنده بین‌شهری، وانت توزیع)، چارت مسافت ۷/۱۴/۳۰ روزه، مدیریت دستگاه‌ها و محدوده‌ها، و ۹ گزارش تحلیلی با خروجی Excel.
                </p>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl ds-dark-recessed-well p-2.5">
                    <div className="text-sm font-black text-[#38BDF8]">68 km/h</div>
                    <div className="text-[10px] text-slate-400">سرعت لحظه‌ای</div>
                  </div>
                  <div className="rounded-xl ds-dark-recessed-well p-2.5">
                    <div className="text-sm font-black text-[#F26422]">-18.4 °C</div>
                    <div className="text-[10px] text-slate-400">سنسور دما</div>
                  </div>
                  <div className="rounded-xl ds-dark-recessed-well p-2.5">
                    <div className="text-sm font-black text-emerald-400">74% (310 L)</div>
                    <div className="text-[10px] text-slate-400">سطح سوخت</div>
                  </div>
                </div>
              </div>

              {/* Component Spec 3: Exploded Isometric Hardware View & Matrix */}
              <div className="rounded-2xl bg-slate-50 p-6 border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-[#0E1F2A]">
                    ۳. نمای انفجاری ۴ لایه ردیاب + جدول نگاشت سخت‌افزار به نرم‌افزار
                  </span>
                  <span className="text-[11px] font-mono text-[#1E88A8] font-bold">
                    صفحه سخت‌افزار (hardware.html)
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  نمایش تعاملی ۴ لایه ردیاب (`۰۱ پوسته صنعتی IP67`، `۰۲ آنتن دوگانه GNSS + GSM`، `۰۳ برد اصلی تله‌متری و سیم‌کارت`، `۰۴ درگاه‌های سنسور`) همراه با جدول ۸ ردیفه نگاشت مستقیم پارامترهای سخت‌افزاری به گزارش‌های MyFarzam.
                </p>
                <div className="rounded-2xl bg-[#0E1F2A] text-white p-3.5 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-slate-300">نگاشت سخت‌افزار به نرم‌افزار</div>
                    <div className="text-sm font-black text-[#F26422]">
                      ۸ پارامتر ورودی به گزارش‌ها و اعلان‌های MyFarzam
                    </div>
                  </div>
                  <span className="text-xs font-mono text-emerald-400 font-bold">
                    Exploded 3D SVG
                  </span>
                </div>
              </div>

              {/* Component Spec 4: Sub-Page Curved Dark Hero Header */}
              <div className="rounded-2xl bg-[#ECEFF4] p-6 border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-[#0E1F2A]">
                    ۴. هدر منحنی صفحات داخلی با برش مقعر لوگو (SubPageCurvedHeader)
                  </span>
                  <span className="text-[11px] font-mono text-[#F26422] font-bold">
                    سخت‌افزار · نرم‌افزار · شرکت · تماس
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  حفظ امضای بصری برش معکوس بالا-راست (`generateHeroNotchPath`) در تمامی صفحات داخلی به همراه ناوبری ۵ صفحه‌ای و دیاگرام ایزومتریک مدارهای ردیابی.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="ds-neumorphic-card rounded-[18px] p-3.5 border border-white">
                    <span className="text-[11px] font-extrabold text-[#F26422]">۰۱. برش معکوس لوگو</span>
                    <div className="text-xs font-extrabold text-[#0E1F2A] mt-0.5">Sweep-Flag = 0</div>
                  </div>
                  <div className="ds-neumorphic-card rounded-[18px] p-3.5 border border-white">
                    <span className="text-[11px] font-extrabold text-[#1E88A8]">۰۲. ناوبری ۵ صفحه</span>
                    <div className="text-xs font-extrabold text-[#0E1F2A] mt-0.5">خانه تا تماس</div>
                  </div>
                </div>
              </div>

              {/* Component Spec 5: Buttons & Action Pills */}
              <div className="rounded-2xl bg-slate-50 p-6 border border-slate-200 space-y-4">
                <div className="text-sm font-extrabold text-[#0E1F2A]">
                  ۵. خانواده دکمه‌های کپسولی برجسته (Protruding Action Pills)
                </div>
                <p className="text-xs text-slate-500">
                  شعاع انحنای کامل (`rounded-full`) با دایره آیکون فرورفته داخلی و سایه سه لایه `.ds-protruding-pill`.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    className="ds-protruding-pill inline-flex items-center gap-3 rounded-full bg-gradient-to-l from-[#FF7B3D] to-[#F26422] text-white font-extrabold text-xs pr-2 pl-5 py-2"
                  >
                    <span className="w-6 h-6 rounded-full bg-black/20 border border-white/30 flex items-center justify-center">
                      <Play className="w-2.5 h-2.5 fill-white text-white" />
                    </span>
                    <span>درخواست دموی رایگان</span>
                  </button>

                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-full bg-[#0E1F2A] text-white font-bold text-xs px-5 py-2.5 shadow"
                  >
                    <span>مشاهده امکانات بیشتر</span>
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Component Spec 6: Isometric Telemetry & Dark Footer Input */}
              <div className="rounded-2xl bg-[#0D1E29] text-white p-6 space-y-4">
                <div className="text-sm font-extrabold">
                  ۶. کاشی‌های ایزومتریک و فیلدهای فرورفته تیره (`.ds-dark-recessed-well`)
                </div>
                <p className="text-xs text-slate-300">
                  ایجاد حس عمق فیزیکی روی سطوح سرمه‌ای با سایه داخلی تیره و حاشیه نوری پایین.
                </p>
                <div className="flex items-center w-full max-w-[290px] rounded-full ds-dark-recessed-well p-1">
                  <span className="w-8 h-8 rounded-full ds-protruding-pill bg-[#F26422] text-white flex items-center justify-center shrink-0">
                    <Send className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-xs text-slate-300 px-3">ایمیل خود را وارد کنید...</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB CONTENT 5: READY-TO-USE CODE EXPORT */}
        {activeTab === 'code' && (
          <div className="p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-[#0E1F2A]">
                  کد کامپوننت منحنی‌های معکوس و توکن‌های اعتمادوام (React + SVG Path)
                </h3>
                <p className="text-xs text-slate-500">
                  کد زیر بر اساس تنظیمات فعلی اسلایدرهای شما تولید شده است.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(fullCodeSnippet, 'full-code')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0E1F2A] hover:bg-[#183244] text-white px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
              >
                {copiedKey === 'full-code' ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>کد کپی شد!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#F26422]" />
                    <span>کپی کل کد کامپوننت</span>
                  </>
                )}
              </button>
            </div>

            <pre
              dir="ltr"
              className="rounded-2xl bg-[#0A161E] text-slate-100 p-5 text-xs font-mono overflow-x-auto leading-relaxed border border-slate-800"
            >
              <code>{fullCodeSnippet}</code>
            </pre>
          </div>
        )}
      </div>
    </section>
  );
};
