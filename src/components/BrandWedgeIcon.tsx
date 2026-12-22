import React from 'react';

interface BrandWedgeIconProps {
  className?: string;
  size?: number | string;
  color?: string;
  flipX?: boolean;
}

/**
 * Official AtiFarzam Brand Wedge Icon
 * Flipped orientation by default: sharp corner points inward toward the font/text in RTL.
 */
export const BrandWedgeIcon: React.FC<BrandWedgeIconProps> = ({
  className = 'w-2.5 h-2.5',
  size,
  color = '#F26422',
  flipX = false,
}) => {
  // Flipped path: sharp corner on the left facing the font
  const pathFlipped =
    'M 20 0 L 31 1 L 37 2 L 42 3 L 50 5 L 54 6 L 62 9 L 67 11 L 81 18 L 86 21 L 89 23 L 92 25 L 96 28 L 100 31 L 108 38 L 112 42 L 119 50 L 122 54 L 125 58 L 127 61 L 129 64 L 132 69 L 135 75 L 140 85 L 143 93 L 144 96 L 147 107 L 148 112 L 149 119 L 150 129 L 150 140 L 149 142 L 148 144 L 145 147 L 143 148 L 141 149 L 10 149 L 8 148 L 6 147 L 3 144 L 2 142 L 1 140 L 1 9 L 2 6 L 6 2 L 8 1 L 10 0 Z';

  // Original path: sharp corner on the right
  const pathOriginal =
    'M 130 0 L 119 1 L 113 2 L 108 3 L 100 5 L 96 6 L 88 9 L 83 11 L 69 18 L 64 21 L 61 23 L 58 25 L 54 28 L 50 31 L 42 38 L 38 42 L 31 50 L 28 54 L 25 58 L 23 61 L 21 64 L 18 69 L 15 75 L 10 85 L 7 93 L 6 96 L 3 107 L 2 112 L 1 119 L 0 129 L 0 140 L 1 142 L 2 144 L 5 147 L 7 148 L 9 149 L 140 149 L 142 148 L 144 147 L 147 144 L 148 142 L 149 140 L 149 9 L 148 6 L 144 2 L 142 1 L 140 0 Z';

  return (
    <svg
      viewBox="0 0 150 150"
      width={size}
      height={size}
      fill={color}
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <path d={flipX ? pathOriginal : pathFlipped} />
    </svg>
  );
};
