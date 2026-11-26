import React, { useMemo } from 'react';

export const StarfieldBackground: React.FC = () => {
  const stars = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        id: i,
        left: `${(i * 37) % 100}%`,
        top: `${(i * 53) % 100}%`,
        size: i % 5 === 0 ? 2.5 : 1.5,
        opacity: 0.25 + ((i % 5) * 0.12),
      })),
    []
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {stars.map((s) => (
        <span
          key={s.id}
          className="absolute rounded-full bg-amber-200"
          style={{
            left: s.left,
            top: s.top,
            width: `${s.size}px`,
            height: `${s.size}px`,
            opacity: s.opacity,
          }}
        />
      ))}
      <div className="absolute -right-48 -top-48 h-[560px] w-[560px] rounded-full border border-amber-400/10" />
      <div className="absolute -left-40 bottom-12 h-[420px] w-[420px] rounded-full border border-purple-400/10" />
    </div>
  );
};
