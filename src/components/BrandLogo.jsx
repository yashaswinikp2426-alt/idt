import React, { useId } from 'react';

const SIZE_MAP = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
};

export function BrandMark({ size = 'md', className = '' }) {
  const uid = useId().replace(/:/g, '');
  const bgId = `lumina-bg-${uid}`;
  const glowId = `lumina-glow-${uid}`;
  const beamId = `lumina-beam-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`${SIZE_MAP[size] || SIZE_MAP.md} shrink-0 drop-shadow-[0_4px_10px_rgba(29,78,216,0.28)] ${className}`}
    >
      <defs>
        <linearGradient id={bgId} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E40AF" />
          <stop offset="55%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <radialGradient id={glowId} cx="0.68" cy="0.32" r="0.38">
          <stop offset="0%" stopColor="#FDE047" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={beamId} x1="42" y1="22" x2="42" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCD34D" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${bgId})`} />
      <rect
        x="3.5"
        y="3.5"
        width="57"
        height="57"
        rx="14.5"
        stroke="#93C5FD"
        strokeOpacity="0.32"
        strokeWidth="1.5"
      />

      <path d="M35 22 L49 22 L55 48 L29 48 Z" fill={`url(#${beamId})`} />
      <circle cx="42" cy="21" r="14" fill={`url(#${glowId})`} />

      <path
        d="M19 50 L19 25 C19 16.5 25.5 13 35.5 15.5 L42 17.5"
        stroke="#FFFFFF"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M14 50 L24 50" stroke="#93C5FD" strokeWidth="3.2" strokeLinecap="round" />

      <rect x="35.5" y="16" width="13.5" height="5" rx="2.5" fill="#F8FAFC" />
      <ellipse cx="42.2" cy="21.4" rx="5.2" ry="2.2" fill="#FBBF24" />
    </svg>
  );
}

export default function BrandLogo({
  size = 'sm',
  variant = 'full',
  className = '',
  textClassName = '',
}) {
  if (variant === 'icon') {
    return <BrandMark size={size} className={className} />;
  }

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <BrandMark size={size} />
      <span
        className={`font-display font-extrabold tracking-tight text-slate-900 dark:text-white ${textClassName}`}
      >
        LUMINA <span className="text-[#1D4ED8] dark:text-sky-400">GRID OS</span>
      </span>
    </span>
  );
}
