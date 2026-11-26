import React from 'react';

interface ZodiacIconProps {
  symbol: string;
  size?: 'sm' | 'md' | 'lg';
}

export const ZodiacIcon: React.FC<ZodiacIconProps> = ({ symbol, size = 'md' }) => {
  const dims =
    size === 'lg'
      ? 'h-20 w-20 text-4xl'
      : size === 'sm'
        ? 'h-10 w-10 text-xl'
        : 'h-14 w-14 text-2xl';
  return (
    <div className={`relative inline-flex items-center justify-center ${dims} shrink-0`}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="jioGoldRing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
        </defs>
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="#1A0B3B"
          fillOpacity="0.9"
          stroke="url(#jioGoldRing)"
          strokeWidth="2.2"
        />
        <circle
          cx="50"
          cy="50"
          r="38"
          fill="none"
          stroke="#FBBF24"
          strokeOpacity="0.3"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
      </svg>
      <span className="relative z-10 font-serif text-amber-200">{symbol}</span>
    </div>
  );
};
