import React from 'react';
import { COLOR_PALETTE } from '../constants/board';
import { PawnStyle, PlayerColor } from '../types/ludo';

interface PawnSvgProps {
  color: PlayerColor;
  styleType?: PawnStyle;
  className?: string;
}

export const PawnSvg: React.FC<PawnSvgProps> = ({
  color,
  styleType = 'classic',
  className = 'w-full h-full',
}) => {
  const palette = COLOR_PALETTE[color];
  const gradId = `pawn-grad-${color}-${styleType}`;
  const rimId = `pawn-rim-${color}-${styleType}`;

  return (
    <svg
      viewBox="0 0 64 76"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={gradId} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor={palette.light} />
          <stop offset="52%" stopColor={palette.primary} />
          <stop offset="100%" stopColor={palette.dark} />
        </radialGradient>
        <linearGradient id={rimId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="50%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>

      {/* Contact ground shadow */}
      <ellipse cx="32" cy="69" rx="20" ry="5.5" fill="rgba(15, 23, 42, 0.36)" />

      {/* Outer white contrast halo for crisp board readability */}
      <path
        d="M32 6C22.6 6 15 13.4 15 22.5C15 28.4 18.1 33.5 22.7 36.4L14.2 59.8C13.1 62.9 15.4 66.2 18.7 66.2H45.3C48.6 66.2 50.9 62.9 49.8 59.8L41.3 36.4C45.9 33.5 49 28.4 49 22.5C49 13.4 41.4 6 32 6Z"
        stroke="#FFFFFF"
        strokeWidth="4.2"
        strokeLinejoin="round"
      />

      {/* Pawn body */}
      <path
        d="M32 7C23.2 7 16 14 16 22.5C16 28.1 19.1 33 23.6 35.8L15.1 59.4C14.1 62.1 16.1 65 19 65H45C47.9 65 49.9 62.1 48.9 59.4L40.4 35.8C44.9 33 48 28.1 48 22.5C48 14 40.8 7 32 7Z"
        fill={`url(#${gradId})`}
        stroke="#0F172A"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Base beveled ring */}
      <ellipse
        cx="32"
        cy="61.5"
        rx="14.5"
        ry="3.6"
        fill={styleType === 'royal' ? `url(#${rimId})` : 'rgba(255,255,255,0.28)'}
        stroke="#0F172A"
        strokeWidth="1.2"
      />

      {/* Collar ring */}
      <path
        d="M23 36.5C26 38.2 38 38.2 41 36.5"
        stroke={styleType === 'royal' ? '#FDE047' : 'rgba(255,255,255,0.72)'}
        strokeWidth="2.6"
        strokeLinecap="round"
      />

      {/* Glossy specular highlight on head */}
      <ellipse
        cx="26.5"
        cy="17.5"
        rx="5.2"
        ry="7.4"
        transform="rotate(-24 26.5 17.5)"
        fill="rgba(255, 255, 255, 0.58)"
      />
      <circle cx="24" cy="14" r="2.2" fill="rgba(255, 255, 255, 0.88)" />

      {/* Crystal facet lines if crystal style */}
      {styleType === 'crystal' && (
        <path
          d="M32 9L24 23L32 35L40 23L32 9ZM24 38L19 59H45L40 38"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      )}

      {/* Royal mini-crown crest if royal style */}
      {styleType === 'royal' && (
        <path
          d="M25 23L27.5 18L32 21L36.5 18L39 23H25Z"
          fill="#FACC15"
          stroke="#78350F"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};
