import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { useSiteContent, getImageTransformCss, useIsMobile } from '../lib/content';

interface SoftwareGlass3DHeroProps {
  className?: string;
}

/**
 * SoftwareGlass3DHero
 *
 * Renders the authentic 3D glass MyFarzam software showcase calibrated to #102333 petrol-navy:
 * 1. Isometric 3D glass mobile slab with live vehicle route & floating telemetry cards
 * 2. Soft, organic kinetic floating / breathing motion in place (matching company glass logo)
 * 3. Interactive responsive micro-tilt on mouse move with smooth spring return
 */
export const SoftwareGlass3DHero: React.FC<SoftwareGlass3DHeroProps> = ({
  className = '',
}) => {
  const siteContent = useSiteContent();
  const isMobile = useIsMobile();
  const heroImg = siteContent?.software?.hero?.image?.trim() || '/assets/aistudio/software_3d_glass.webp';
  const heroAlt = siteContent?.software?.hero?.imageAlt?.trim() || 'سامانه نرم‌افزاری مدیریت ناوگان MyFarzam و پایش زنده خودرو';
  const heroImgCss = getImageTransformCss((siteContent?.software?.hero as any)?.imageTransform, isMobile);
  const containerRef = useRef<HTMLDivElement>(null);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const xRel = (e.clientX - rect.left) / rect.width - 0.5;
    const yRel = (e.clientY - rect.top) / rect.height - 0.5;
    setMouseOffset({ x: xRel * 10, y: -yRel * 8 });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setMouseOffset({ x: 0, y: 0 });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative w-full h-full flex items-center justify-center select-none cursor-pointer translate-x-0 sm:translate-x-2 lg:translate-x-4 ${className}`}
      style={{ perspective: 1200 }}
      aria-label="سامانه نرم‌افزاری شیشه‌ای سه‌بعدی MyFarzam با جنبش نرم شناور"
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
                scale: 1.03,
              }
            : {
                // Soft kinetic floating / breathing in place
                y: [-5, 5, -5],
                rotateY: [-2.5, 2.5, -2.5],
                rotateX: [1.8, -1.8, 1.8],
                rotateZ: [-0.6, 0.6, -0.6],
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
        <img
          src={heroImg}
          alt={heroAlt}
          className="w-full h-full object-contain scale-[0.86] sm:scale-[0.90] lg:scale-[0.92] pointer-events-none filter drop-shadow-[0_24px_48px_rgba(4,10,16,0.85)] drop-shadow-[0_0_24px_rgba(16,35,51,0.7)] drop-shadow-[0_0_18px_rgba(242,100,34,0.18)]"
          style={heroImgCss}
        />
      </motion.div>
    </div>
  );
};
