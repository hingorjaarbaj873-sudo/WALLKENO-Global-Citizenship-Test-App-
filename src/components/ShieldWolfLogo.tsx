import React from 'react';

interface ShieldWolfLogoProps {
  size?: number;
  animated?: boolean;
  className?: string;
}

export const ShieldWolfLogo: React.FC<ShieldWolfLogoProps> = ({
  size = 40,
  animated = false,
  className = '',
}) => {
  const uid = animated ? 'splash' : 'nav';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${animated ? 'animate-shield-pulse' : ''} ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`wk-rim-${uid}`} x1="20" y1="12" x2="108" y2="116" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="45%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
        <linearGradient id={`wk-bg-${uid}`} x1="64" y1="12" x2="64" y2="116" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#172554" />
          <stop offset="100%" stopColor="#0B1020" />
        </linearGradient>
        <linearGradient id={`wk-wolf-${uid}`} x1="64" y1="28" x2="64" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>

      {/* Outer Shield Body */}
      <path
        d="M64 10L106 25.5V60.5C106 88 87.2 108.5 64 117.5C40.8 108.5 22 88 22 60.5V25.5L64 10Z"
        fill={`url(#wk-bg-${uid})`}
        stroke={`url(#wk-rim-${uid})`}
        strokeWidth="4.2"
        strokeLinejoin="round"
        className={animated ? 'animate-shield-draw' : ''}
      />

      {/* Inner Hairline Shield */}
      <path
        d="M64 18.5L97.5 31V59.5C97.5 82 82.4 99.5 64 107.8C45.6 99.5 30.5 82 30.5 59.5V31L64 18.5Z"
        stroke="#3B82F6"
        strokeOpacity="0.35"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Geometric Wolf Silhouette */}
      <path
        d="M42 32L51.5 46H76.5L86 32L90.5 56L79 68.5L73.5 87.5L64 95L54.5 87.5L49 68.5L37.5 56L42 32Z"
        fill={`url(#wk-wolf-${uid})`}
        fillOpacity="0.28"
        stroke="#60A5FA"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />

      {/* Cheek & Brow Facets */}
      <path
        d="M51.5 46L64 56L76.5 46M37.5 56L52 61L49 68.5M90.5 56L76 61L79 68.5M54.5 87.5L64 79L73.5 87.5"
        stroke="#93C5FD"
        strokeOpacity="0.55"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Focused Eyes */}
      <path d="M49 58.5L58.5 61.5L52.5 65L49 58.5Z" fill="#DBEAFE" />
      <path d="M79 58.5L69.5 61.5L75.5 65L79 58.5Z" fill="#DBEAFE" />

      {/* Center Nose Ridge */}
      <path
        d="M64 55.5L68.5 75.5L64 81.5L59.5 75.5L64 55.5Z"
        fill="#60A5FA"
        fillOpacity="0.9"
      />
    </svg>
  );
};
