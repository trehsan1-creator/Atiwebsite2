import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface IsometricHeroDashboardProps {
  showCadOverlay?: boolean;
  imageSrc?: string;
  imageAlt?: string;
  imageRotate?: number;
  imageScale?: number;
}

const DEFAULT_HERO_IMAGE = '/assets/aistudio/hero_glass_isometric_dashboard.webp';
const DEFAULT_HERO_ALT =
  'داشبورد سه‌بعدی شیشه‌ای مدیریت هوشمند ناوگان و ردیابی GPS آتی‌فرزام';

export const IsometricHeroDashboard: React.FC<IsometricHeroDashboardProps> = ({
  imageSrc = DEFAULT_HERO_IMAGE,
  imageAlt = DEFAULT_HERO_ALT,
  imageRotate = 0,
  imageScale = 1,
}) => {
  return (
    <div className="relative w-full h-[270px] sm:h-[310px] lg:h-[360px] xl:h-[395px] flex items-center justify-center select-none">
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        animate={{
          y: [-4, 4, -4],
          scale: [1, 1.012, 1],
        }}
        transition={{
          y: { duration: 5.2, repeat: Infinity, ease: 'easeInOut' },
          scale: { duration: 5.2, repeat: Infinity, ease: 'easeInOut' },
        }}
        whileHover={{
          scale: 1.03,
          y: -6,
          transition: { duration: 0.25 },
        }}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={imageSrc}
            src={imageSrc}
            alt={imageAlt}
            width={1024}
            height={904}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            initial={{ opacity: 0, scale: imageScale * 0.96, rotate: imageRotate, y: 10 }}
            animate={{ opacity: 1, scale: imageScale, rotate: imageRotate, y: 0 }}
            exit={{ opacity: 0, scale: imageScale * 0.96, rotate: imageRotate, y: -10 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[510px] xl:max-w-[560px] max-h-[360px] xl:max-h-[395px] h-auto object-contain pointer-events-none filter drop-shadow-[0_24px_48px_rgba(4,10,16,0.85)] drop-shadow-[0_0_24px_rgba(16,35,51,0.7)] drop-shadow-[0_0_18px_rgba(56,189,248,0.18)]"
          />
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
