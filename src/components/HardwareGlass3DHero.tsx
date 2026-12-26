import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { useSiteContent, getImageTransformCss, useIsMobile } from '../lib/content';

interface HardwareGlass3DHeroProps {
  className?: string;
}

const EASE_MECH = [0.42, 0.0, 0.22, 1] as const;

interface MorphLayer {
  id: string;
  src: string;
  alt: string;
  zIndex: number;
  closedX: string;
  closedY: string;
  fadeMode: 'handoff' | 'battery' | 'extras';
}

/**
 * Exact 1040x1040 physical morph layers extracted from the transparent FMB920
 * exploded render. Each layer glides vertically onto its exact matching pixel
 * coordinate inside fmb920_glass_closed.webp before handing off to the crisp sealed render.
 */
const MORPH_LAYERS: MorphLayer[] = [
  {
    id: 'bottom',
    src: '/assets/aistudio/fmb920_morph_bottom.webp',
    alt: 'بدنه پایینی شیشه‌ای ردیاب FMB920',
    zIndex: 10,
    closedX: '-0.38%',
    closedY: '-23.08%',
    fadeMode: 'handoff',
  },
  {
    id: 'pcb',
    src: '/assets/aistudio/fmb920_morph_pcb.webp',
    alt: 'برد الکترونیکی و باتری لیتیوم‌یونی ردیاب FMB920',
    zIndex: 30,
    closedX: '-0.38%',
    closedY: '0.10%',
    fadeMode: 'handoff',
  },
  {
    id: 'top',
    src: '/assets/aistudio/fmb920_morph_top.webp',
    alt: 'قاب شیشه‌ای بالایی ردیاب FMB920',
    zIndex: 40,
    closedX: '-0.38%',
    closedY: '24.52%',
    fadeMode: 'handoff',
  },
];

/**
 * HardwareGlass3DHero
 *
 * True physical disassembly / assembly morph on hover:
 * - Rest (mouse out): Crisp sealed crystal-glass tracker gently floating in place
 * - Hover (mouse in): Sealed render hands off seamlessly to aligned layers, which glide apart
 * - Mouse leave: Layers glide cleanly back together and lock into the crisp sealed render
 */
export const HardwareGlass3DHero: React.FC<HardwareGlass3DHeroProps> = ({
  className = '',
}) => {
  const siteContent = useSiteContent();
  const isMobile = useIsMobile();
  const heroCfg = siteContent?.hardware?.hero;
  const customImage = heroCfg?.customImage?.trim() || '';
  const customImageCss = getImageTransformCss((heroCfg as any)?.customImageTransform, isMobile);
  const closedImage = heroCfg?.closedImage?.trim() || '/assets/aistudio/fmb920_glass_closed.webp';
  const closedImageCss = getImageTransformCss((heroCfg as any)?.closedImageTransform, isMobile);
  const imageAlt = heroCfg?.imageAlt?.trim() || 'ردیاب سخت‌افزاری شیشه‌ای سه‌بعدی بسته FMB920 آتی‌فرزام';

  const groupCss = getImageTransformCss(
    isMobile
      ? {
          scale: (heroCfg as any)?.mobileImageScale,
          rotate: (heroCfg as any)?.mobileImageRotate,
          offsetX: (heroCfg as any)?.mobileImageOffsetX,
          offsetY: (heroCfg as any)?.mobileImageOffsetY,
          opacity: (heroCfg as any)?.mobileImageOpacity,
          flipX: (heroCfg as any)?.mobileImageFlipX,
        }
      : {
          scale: (heroCfg as any)?.imageScale,
          rotate: (heroCfg as any)?.imageRotate,
          offsetX: (heroCfg as any)?.imageOffsetX,
          offsetY: (heroCfg as any)?.imageOffsetY,
          opacity: (heroCfg as any)?.imageOpacity,
          flipX: (heroCfg as any)?.imageFlipX,
        },
    false
  );

  const layerTransformById: Record<string, React.CSSProperties | undefined> = {
    top: getImageTransformCss((heroCfg as any)?.topImageTransform, isMobile),
    pcb: getImageTransformCss((heroCfg as any)?.pcbImageTransform, isMobile),
    bottom: getImageTransformCss((heroCfg as any)?.bottomImageTransform, isMobile),
  };

  const resolvedLayers: MorphLayer[] = MORPH_LAYERS.map((layer) => {
    if (layer.id === 'top' && heroCfg?.topImage?.trim()) return { ...layer, src: heroCfg.topImage.trim() };
    if (layer.id === 'pcb' && heroCfg?.pcbImage?.trim()) return { ...layer, src: heroCfg.pcbImage.trim() };
    if (layer.id === 'bottom' && heroCfg?.bottomImage?.trim()) return { ...layer, src: heroCfg.bottomImage.trim() };
    return layer;
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const lastPointerTypeRef = useRef<string>('mouse');
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isToggledOpen, setIsToggledOpen] = useState(false);

  // Desktop: opens on mouse hover and closes on leave.
  // Mobile/Touch: toggles open/closed on each tap.
  const isOpen = isHovered || isToggledOpen;
  const isClosed = !isOpen;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const xRel = (e.clientX - rect.left) / rect.width - 0.5;
    const yRel = (e.clientY - rect.top) / rect.height - 0.5;
    setMouseOffset({ x: xRel * 10, y: -yRel * 8 });
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    lastPointerTypeRef.current = e.pointerType;
    if (e.pointerType === 'mouse') {
      setIsHovered(true);
    }
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') {
      setIsHovered(false);
      setMouseOffset({ x: 0, y: 0 });
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    lastPointerTypeRef.current = e.pointerType;
  };

  const handleClick = () => {
    // Only toggle on touch / pen taps; desktop mouse already opens on hover and closes on leave.
    if (lastPointerTypeRef.current !== 'mouse') {
      setIsToggledOpen((prev) => !prev);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setIsToggledOpen((prev) => !prev);
    }
  };

  return (
    <div
      ref={containerRef}
      role="button"
      tabIndex={0}
      aria-pressed={isOpen}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={`relative w-full h-full flex items-center justify-center select-none cursor-pointer touch-manipulation focus:outline-none ${className}`}
      style={{ perspective: 1200, ...groupCss }}
      aria-label="ردیاب سخت‌افزاری شیشه‌ای سه‌بعدی تعاملی آتی‌فرزام؛ با رفتن ماوس یا لمس در موبایل قطعات باز و بسته می‌شود"
    >
      <motion.div
        className="relative h-full max-w-full aspect-square flex items-center justify-center"
        style={{
          transformStyle: 'preserve-3d',
          filter:
            'drop-shadow(0 24px 48px rgba(0,0,0,0.68)) drop-shadow(0 0 24px rgba(255,255,255,0.16)) drop-shadow(0 0 14px rgba(56,189,248,0.14))',
        }}
        animate={
          isOpen
            ? {
                y: -4,
                rotateY: mouseOffset.x,
                rotateX: mouseOffset.y,
                scale: 1.03,
              }
            : {
                y: [-5, 5, -5],
                rotateY: [-2.5, 2.5, -2.5],
                rotateX: [1.8, -1.8, 1.8],
                rotateZ: [-0.6, 0.6, -0.6],
                scale: [1, 1.015, 1],
              }
        }
        transition={
          isOpen
            ? { type: 'spring', stiffness: 260, damping: 22 }
            : {
                y: { duration: 4.8, repeat: Infinity, ease: 'easeInOut' },
                rotateY: { duration: 6.2, repeat: Infinity, ease: 'easeInOut' },
                rotateX: { duration: 5.4, repeat: Infinity, ease: 'easeInOut' },
                rotateZ: { duration: 7.0, repeat: Infinity, ease: 'easeInOut' },
                scale: { duration: 5.0, repeat: Infinity, ease: 'easeInOut' },
              }
        }
        whileTap={{
          scale: 0.97,
          transition: { duration: 0.12 },
        }}
      >
        {customImage ? (
          <img
            src={customImage}
            alt={imageAlt}
            draggable={false}
            className="w-full h-full object-contain pointer-events-none"
            style={customImageCss}
          />
        ) : (
          <>
            {/* Physical Layers sliding between closed coordinates and exploded view */}
            {resolvedLayers.map((layer) => {
              const opacityTransition = isClosed
                ? layer.fadeMode === 'extras'
                  ? { duration: 0.34, delay: 0.04, ease: EASE_MECH }
                  : layer.fadeMode === 'battery'
                  ? { duration: 0.34, delay: 0.32, ease: EASE_MECH }
                  : { duration: 0.24, delay: 0.58, ease: EASE_MECH }
                : layer.fadeMode === 'extras'
                ? { duration: 0.34, delay: 0.34, ease: EASE_MECH }
                : layer.fadeMode === 'battery'
                ? { duration: 0.32, delay: 0.22, ease: EASE_MECH }
                : { duration: 0.16, delay: 0.0, ease: EASE_MECH };

              const moveDelay = isClosed ? 0.0 : 0.08;
              const moveDuration = isClosed ? 0.72 : 0.70;

              return (
                <motion.img
                  key={layer.id}
                  src={layer.src}
                  alt={layer.alt}
                  draggable={false}
                  className="absolute inset-0 w-full h-full object-contain pointer-events-none will-change-transform"
                  style={{ zIndex: layer.zIndex, ...layerTransformById[layer.id] }}
                  initial={{ x: layer.closedX, y: layer.closedY, opacity: 0 }}
                  animate={
                    isClosed
                      ? { x: layer.closedX, y: layer.closedY, opacity: 0 }
                      : { x: '0%', y: '0%', opacity: 1 }
                  }
                  transition={{
                    x: { duration: moveDuration, delay: moveDelay, ease: EASE_MECH },
                    y: { duration: moveDuration, delay: moveDelay, ease: EASE_MECH },
                    opacity: opacityTransition,
                  }}
                />
              );
            })}

            {/* Official Razor-Sharp Closed Crystal Render (Default rest state) */}
            <motion.img
              src={closedImage}
              alt={imageAlt}
              draggable={false}
              className="absolute inset-0 w-full h-full object-contain pointer-events-none will-change-transform"
              style={{ zIndex: 50, ...closedImageCss }}
              initial={{ opacity: 1 }}
              animate={{ opacity: isClosed ? 1 : 0 }}
              transition={
                isClosed
                  ? { duration: 0.26, delay: 0.56, ease: EASE_MECH }
                  : { duration: 0.20, delay: 0.0, ease: EASE_MECH }
              }
            />
          </>
        )}
      </motion.div>
    </div>
  );
};
