import React from 'react';
import { KundliData } from '../types/astro';
import { useLanguage } from '../contexts/LanguageContext';

interface NorthIndianChartProps {
  kundli: KundliData;
}

const SHORT_PLANET: Record<string, { en: string; hi: string }> = {
  Sun: { en: 'Su', hi: 'सू' },
  Moon: { en: 'Mo', hi: 'चं' },
  Mars: { en: 'Ma', hi: 'मं' },
  Mercury: { en: 'Me', hi: 'बु' },
  Jupiter: { en: 'Ju', hi: 'गु' },
  Venus: { en: 'Ve', hi: 'शु' },
  Saturn: { en: 'Sa', hi: 'श' },
  Rahu: { en: 'Ra', hi: 'रा' },
  Ketu: { en: 'Ke', hi: 'के' },
};

const HOUSE_COORDS: Record<number, { rashiX: number; rashiY: number; px: number; py: number }> = {
  1: { rashiX: 200, rashiY: 165, px: 200, py: 105 },
  2: { rashiX: 100, rashiY: 75, px: 100, py: 48 },
  3: { rashiX: 58, rashiY: 112, px: 45, py: 145 },
  4: { rashiX: 155, rashiY: 205, px: 95, py: 205 },
  5: { rashiX: 58, rashiY: 295, px: 45, py: 265 },
  6: { rashiX: 100, rashiY: 332, px: 100, py: 365 },
  7: { rashiX: 200, rashiY: 242, px: 200, py: 300 },
  8: { rashiX: 300, rashiY: 332, px: 300, py: 365 },
  9: { rashiX: 342, rashiY: 295, px: 355, py: 265 },
  10: { rashiX: 245, rashiY: 205, px: 305, py: 205 },
  11: { rashiX: 342, rashiY: 112, px: 355, py: 145 },
  12: { rashiX: 300, rashiY: 75, px: 300, py: 48 },
};

export const NorthIndianChart: React.FC<NorthIndianChartProps> = ({ kundli }) => {
  const { lang } = useLanguage();

  const housePlanets = (houseNum: number) =>
    kundli.planets
      .filter((p) => p.house === houseNum)
      .map(
        (p) =>
          `${SHORT_PLANET[p.id][lang]}${p.isRetrograde && p.id !== 'Rahu' && p.id !== 'Ketu' ? '*' : ''}`
      );

  return (
    <div className="w-full max-w-[400px] mx-auto">
      <svg
        viewBox="0 0 400 400"
        className="w-full h-auto rounded-2xl border border-amber-400/35 bg-slate-950/90"
        role="img"
        aria-label={lang === 'hi' ? 'उत्तर भारतीय लग्न कुंडली चार्ट' : 'North Indian Lagna Kundli Chart'}
      >
        <rect x="4" y="4" width="392" height="392" fill="none" stroke="#F59E0B" strokeWidth="2" />
        <line x1="4" y1="4" x2="396" y2="396" stroke="#F59E0B" strokeOpacity="0.6" strokeWidth="1.5" />
        <line x1="396" y1="4" x2="4" y2="396" stroke="#F59E0B" strokeOpacity="0.6" strokeWidth="1.5" />
        <polygon
          points="200,4 396,200 200,396 4,200"
          fill="rgba(46,16,101,0.24)"
          stroke="#FBBF24"
          strokeWidth="1.75"
        />

        {Array.from({ length: 12 }, (_, idx) => {
          const house = idx + 1;
          const rashiNum = ((kundli.lagnaRashiIndex + idx) % 12) + 1;
          const coords = HOUSE_COORDS[house];
          const plist = housePlanets(house);

          return (
            <g key={house}>
              <text
                x={coords.rashiX}
                y={coords.rashiY}
                textAnchor="middle"
                fill="#FDE68A"
                fontSize="12"
                fontWeight="700"
                opacity="0.88"
              >
                {rashiNum}
              </text>
              <text
                x={coords.px}
                y={coords.py}
                textAnchor="middle"
                fill="#F8FAFC"
                fontSize="12"
                fontWeight="600"
              >
                {plist.slice(0, 3).join(' ')}
              </text>
              {plist.length > 3 && (
                <text
                  x={coords.px}
                  y={coords.py + 15}
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize="11"
                  fontWeight="600"
                >
                  {plist.slice(3).join(' ')}
                </text>
              )}
            </g>
          );
        })}

        <text
          x="200"
          y="204"
          textAnchor="middle"
          fill="#FBBF24"
          fontSize="11"
          fontWeight="700"
          opacity="0.75"
        >
          {lang === 'hi' ? 'लग्न' : 'LAGNA'}
        </text>
      </svg>
    </div>
  );
};
