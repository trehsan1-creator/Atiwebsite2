import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';

interface FarzamGlass3DLogoProps {
  className?: string;
}

/**
 * FarzamGlass3DLogo
 *
 * Renders the authentic 3D frosted white crystal glass Farzam emblem matching the hero 3D glass dashboard:
 * 1. Stationary in place at its 3/4 isometric beauty pose (no 360 auto-spin)
 * 2. Soft, luxurious organic kinetic floating / breathing motion in place
 * 3. Interactive responsive micro-tilt on mouse move with smooth return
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
    const xRel = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to 0.5
    const yRel = (e.clientY - rect.top) / rect.height - 0.5;
    // Subtle tilt: max 8 degrees on Y, max 6 degrees on X
    setMouseOffset({ x: xRel * 12, y: -yRel * 10 });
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
                // Soft kinetic floating / breathing in place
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
        <img
          src="/assets/aistudio/farzam_3d_glass_logo.webp"
          alt="نشان سه‌بعدی شیشه‌ای آتی‌فرزام"
          className="w-full h-full object-contain pointer-events-none filter drop-shadow-[0_24px_48px_rgba(0,0,0,0.7)] drop-shadow-[0_0_24px_rgba(255,255,255,0.18)] drop-shadow-[0_0_12px_rgba(56,189,248,0.14)]"
        />
      </motion.div>
    </div>
  );
};
