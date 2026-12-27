import React from 'react';
import {
  MapPin,
  BarChart3,
  Zap,
  Coins,
  ShieldCheck,
  Headphones,
} from 'lucide-react';
import { useSiteContent, getImageTransformCss, getTextStyleCss, useIsMobile } from '../lib/content';
import { CONTENT_ICONS } from '../lib/icons';

interface ControlSectionProps {
  onOpenModal: (mode: 'demo' | 'video' | 'features') => void;
}

const TOP_STRIP_ITEMS = [
  { id: 'strip-1', label: 'ردیابی لحظه‌ای ناوگان', icon: MapPin },
  { id: 'strip-2', label: 'گزارش‌گیری پیشرفته', icon: BarChart3 },
  { id: 'strip-3', label: 'افزایش بهره‌وری', icon: Zap },
  { id: 'strip-4', label: 'کاهش هزینه‌ها', icon: Coins },
  { id: 'strip-5', label: 'امنیت و هشدار هوشمند', icon: ShieldCheck },
  { id: 'strip-6', label: 'پشتیبانی', icon: Headphones },
];

export const ControlSectionMockups: React.FC<ControlSectionProps> = ({ onOpenModal: _onOpenModal }) => {
  const siteContent = useSiteContent();
  const isMobile = useIsMobile();

  const cmsStrip = siteContent?.home?.strip?.items;
  const stripItems = Array.isArray(cmsStrip) && cmsStrip.length > 0
    ? cmsStrip.map((it: any, idx: number) => ({
        id: it.id || `strip-${idx}`,
        label: it.label || '',
        icon: CONTENT_ICONS[it.icon] || TOP_STRIP_ITEMS[idx % TOP_STRIP_ITEMS.length].icon,
      }))
    : TOP_STRIP_ITEMS;

  const ctrl = (siteContent?.home?.control || {}) as Record<string, any>;
  const ctrlKicker = (ctrl.kicker || '').trim() || 'راهکار جامع مدیریت ناوگان';
  const ctrlTitle = (ctrl.title || '').trim() || 'همه چیز تحت کنترل شماست.';
  const ctrlDesc = (ctrl.description || '').trim() || 'ردیابی لحظه‌ای ناوگان، پایش هوشمند مسیرها و گزارش‌گیری تحلیلی دقیق با سامانه MyFarzam.';
  const ctrlImg = (ctrl.image || '').trim() || '/assets/aistudio/banner_web1_340233e6.webp';
  const ctrlAlt = (ctrl.imageAlt || '').trim() || 'سامانه مدیریت ناوگان و ردیابی MyFarzam بر روی وب و موبایل';
  const ctrlImgCss = getImageTransformCss(ctrl.imageTransform, isMobile);

  return (
    <section className="relative w-full max-w-[1380px] mx-auto px-4 sm:px-6">
      {/* 6-Item Horizontal Feature Bar: Single row on desktop, 3x2 grid on mobile/tablet */}
      <div
        style={{
          backgroundColor: '#bdc6d6',
          borderStyle: 'none',
          borderWidth: '0px',
        }}
        className="relative z-20 mt-8 sm:mt-10 mb-12 rounded-[22px] bg-[#bdc6d6] border-none px-3 sm:px-6 lg:px-6 py-3 lg:py-2.5 shadow-[0_10px_24px_-8px_rgba(14,31,42,0.08),inset_0_2px_4px_rgba(16,35,51,0.06)]"
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-2.5 gap-x-2 sm:gap-x-3 lg:gap-1.5 items-center">
          {stripItems.map((item) => {
            const IconComponent = item.icon;

            return (
              <div
                key={item.id}
                className="flex items-center justify-start lg:justify-center gap-1.5 sm:gap-2 px-1.5 sm:px-2.5 py-1.5 sm:py-2 select-none"
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-white shadow-[0_2px_5px_rgba(14,31,42,0.07)] flex items-center justify-center shrink-0 text-[#0E1F2A]">
                  <IconComponent className="w-3.5 h-3.5 text-[#F26422]" />
                </div>
                <span className="text-[11px] sm:text-xs lg:text-[12.5px] xl:text-[13px] font-bold text-[#142B39] whitespace-nowrap">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main 2-Column Section: Right (Copy & CTAs) | Left (Laptop & Phone Mockup) */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-center py-3">
        {/* Column 1 (Right in RTL - 6 cols): Editorial Headline, Recessed Kicker Badge, Description & Protruding Action Pills */}
        <div className="lg:col-span-6 flex flex-col items-start text-right px-1 sm:px-2">
          {/* Orange Kicker inside a subtle Recessed Pill Well */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full ds-recessed-well ds-text-engraved-orange font-bold text-[11px] sm:text-xs mb-2.5">
            <span
              className="w-3 h-2 bg-[#F26422] rounded-t-full inline-block shrink-0 shadow-[0_2px_4px_rgba(242,100,34,0.4)]"
              aria-hidden="true"
            />
            <span style={getTextStyleCss(ctrl.kickerStyle, isMobile)}>{ctrlKicker}</span>
          </div>

          <h2
            className="ds-text-embossed-light text-lg sm:text-[28px] font-extrabold leading-snug tracking-tight mb-2.5 sm:mb-3"
            style={{ textWrap: 'balance', ...getTextStyleCss(ctrl.titleStyle, isMobile) }}
          >
            {ctrlTitle}
          </h2>

          <p
            className="text-[#3E5262] font-medium text-[12px] sm:text-[14px] leading-6 sm:leading-7 mb-5 sm:mb-6 max-w-[480px]"
            style={getTextStyleCss(ctrl.descriptionStyle, isMobile)}
          >
            {String(ctrlDesc).split(/(MyFarzam\.?)/g).map((part: string, idx: number) =>
              part === 'MyFarzam.' || part === 'MyFarzam' ? (
                <span key={idx} className="whitespace-nowrap">
                  <bdi dir="ltr">MyFarzam</bdi>
                  {part.endsWith('.') ? '.' : ''}
                </span>
              ) : (
                <React.Fragment key={idx}>{part}</React.Fragment>
              )
            )}
          </p>
        </div>

        {/* Column 2 (Left in RTL - 6 cols): Real 3D Web & Mobile GIS Showcase Image */}
        <div className="lg:col-span-6 relative flex items-center justify-center">
          <div className="relative w-full max-w-[560px] flex items-center justify-center p-1 sm:p-2">
            {/* Subtle Pedestal Ambient Light */}
            <div
              className="absolute -inset-x-2 bottom-2 h-10 rounded-full bg-gradient-to-r from-transparent via-[#CBD6E4]/50 to-transparent blur-xl pointer-events-none"
              aria-hidden="true"
            />
            <img
              src={ctrlImg}
              alt={ctrlAlt}
              width={1600}
              height={960}
              style={ctrlImgCss}
              className="relative z-10 w-full h-auto object-contain drop-shadow-[0_22px_45px_rgba(14,31,42,0.18)] transition-transform duration-500 ease-out hover:scale-[1.02]"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
