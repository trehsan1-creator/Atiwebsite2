import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';

interface FarzamGlass3DLogoProps {
  className?: string;
}

const GLASS_LOGO_SRC = '/assets/aistudio/farzam_3d_glass_logo.webp';

/**
 * FarzamGlass3DLogo
 *
 * Preserves the exact 3D frosted crystal glass Farzam emblem geometry, bevels,
 * and prismatic dispersion edges while driving two mask-locked optical layers
 * inside the glass silhouette:
 * 1. Dominant deep navy traveling shadow (`mix-blend-mode: multiply`) tracing
 *    the arch, upper bar, shield, and left leg along desynchronized loops.
 * 2. Subtle warm orange subsurface light (`mix-blend-mode: color` + whisper of
 *    `soft-light`) moving antiphase across the opposite glass face.
 */
export const FarzamGlass3DLogo: React.FC<FarzamGlass3DLogoProps> = ({
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const xRel = (e.clientX - rect.left) / rect.width - 0.5;
    const yRel = (e.clientY - rect.top) / rect.height - 0.5;
    setMouseOffset({ x: xRel * 12, y: -yRel * 10 });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setMouseOffset({ x: 0, y: 0 });
  };

  const maskStyle: React.CSSProperties = {
    WebkitMaskImage: `url(${GLASS_LOGO_SRC})`,
    maskImage: `url(${GLASS_LOGO_SRC})`,
    WebkitMaskSize: '100% 100%',
    maskSize: '100% 100%',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
    WebkitMaskPosition: 'center',
    maskPosition: 'center',
    maskMode: 'alpha',
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative w-full h-full flex items-center justify-center select-none cursor-pointer ${className}`}
      style={{ perspective: 1200 }}
      aria-label="نشان سه‌بعدی شیشه‌ای آتی‌فرزام با جنبش نرم شناور"
    >
      <motion.div
        className="relative w-full h-full flex items-center justify-center"
        style={{ transformStyle: 'preserve-3d' }}
        animate={
          isHovered
            ? {
                y: -6,
                rotateY: mouseOffset.x,
                rotateX: mouseOffset.y,
                scale: 1.035,
              }
            : {
                y: [-5, 5, -5],
                rotateY: [-3, 3, -3],
                rotateX: [2, -2, 2],
                rotateZ: [-0.8, 0.8, -0.8],
                scale: [1, 1.015, 1],
              }
        }
        transition={
          isHovered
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
        {/* Exact 840:1167 coordinate lock so alpha mask aligns 1:1 with the 3D glass emblem */}
        <div className="relative h-full max-w-full aspect-[840/1167] isolate drop-shadow-[0_24px_48px_rgba(0,0,0,0.7)] drop-shadow-[0_0_24px_rgba(255,255,255,0.16)] drop-shadow-[0_0_12px_rgba(56,189,248,0.14)]">
          {/* Untouched 3D frosted crystal glass base image */}
          <img
            src={GLASS_LOGO_SRC}
            alt="نشان سه‌بعدی شیشه‌ای آتی‌فرزام"
            className="block w-full h-full pointer-events-none select-none"
            draggable={false}
          />

          {/* Direct sibling blend layers masked to exact alpha silhouette — pure luminous lights, zero dark shadow */}
          <div
            className="absolute inset-0 overflow-hidden pointer-events-none mix-blend-color"
            style={maskStyle}
            aria-hidden="true"
          >
            <div className="af-glass-navy-light-a" />
            <div className="af-glass-navy-light-b" />
          </div>

          <div
            className="absolute inset-0 overflow-hidden pointer-events-none mix-blend-soft-light"
            style={maskStyle}
            aria-hidden="true"
          >
            <div className="af-glass-navy-glow" />
            <div className="af-glass-orange-glow" />
          </div>

          <div
            className="absolute inset-0 overflow-hidden pointer-events-none mix-blend-screen"
            style={maskStyle}
            aria-hidden="true"
          >
            <div className="af-glass-navy-core" />
          </div>

          <div
            className="absolute inset-0 overflow-hidden pointer-events-none mix-blend-color"
            style={maskStyle}
            aria-hidden="true"
          >
            <div className="af-glass-orange-tint" />
          </div>

          <div
            className="absolute inset-0 overflow-hidden pointer-events-none mix-blend-overlay"
            style={maskStyle}
            aria-hidden="true"
          >
            <div className="af-glass-sheen" />
          </div>
        </div>
      </motion.div>
    </div>
  );
};
