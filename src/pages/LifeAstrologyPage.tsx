import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Coins, Gem, GraduationCap, Heart } from 'lucide-react';
import { getSavedCharts } from '../lib/storage';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { KundliData } from '../types/astro';
import { RASHIS } from '../lib/astrology/constants';
import { SEOHead } from '../components/SEOHead';
import { DisclaimerBanner } from '../components/DisclaimerBanner';

type DomainKey = 'love' | 'marriage' | 'career' | 'education' | 'finance';

const DOMAIN_CONFIG: Array<{
  key: DomainKey;
  icon: React.ComponentType<{ className?: string }>;
  titleEn: string;
  titleHi: string;
  houses: number[];
  karaka: 'Venus' | 'Jupiter' | 'Saturn' | 'Mercury';
}> = [
  { key: 'love', icon: Heart, titleEn: 'Love & Romance', titleHi: 'प्रेम और आकर्षण', houses: [5, 7], karaka: 'Venus' },
  { key: 'marriage', icon: Gem, titleEn: 'Marriage & Partnership', titleHi: 'विवाह और दांपत्य', houses: [7, 2], karaka: 'Venus' },
  { key: 'career', icon: Briefcase, titleEn: 'Career & Profession', titleHi: 'करियर और व्यवसाय', houses: [10, 6], karaka: 'Saturn' },
  { key: 'education', icon: GraduationCap, titleEn: 'Education & Wisdom', titleHi: 'शिक्षा और विद्या', houses: [4, 5, 9], karaka: 'Mercury' },
  { key: 'finance', icon: Coins, titleEn: 'Finance & Prosperity', titleHi: 'धन और समृद्धि', houses: [2, 11], karaka: 'Jupiter' },
];

export const LifeAstrologyPage: React.FC = () => {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const [charts, setCharts] = useState<KundliData[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [activeDomain, setActiveDomain] = useState<DomainKey>('love');

  useEffect(() => {
    getSavedCharts(user?.id).then((list) => {
      setCharts(list);
      if (list.length > 0) setSelectedId(list[0].id || '');
    });
  }, [user?.id]);

  const activeChart = charts.find((c) => c.id === selectedId) || charts[0];
  const domain = DOMAIN_CONFIG.find((d) => d.key === activeDomain)!;

  const houseInfos = activeChart
    ? domain.houses.map((h) => {
        const rashiIdx = (activeChart.lagnaRashiIndex + (h - 1)) % 12;
        const occupants = activeChart.planets.filter((p) => p.house === h);
        return { house: h, rashi: RASHIS[rashiIdx], occupants };
      })
    : [];

  const karakaPlanet = activeChart?.planets.find((p) => p.id === domain.karaka);

  return (
    <div className="space-y-8">
      <SEOHead
        title="Love, Marriage, Career, Education & Finance Astrology"
        description="Explore Vedic house-by-house astrology for Love, Marriage, Career, Education, and Finance based on your computed Kundli."
        path="/life-astrology"
      />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold gold-gradient-text">
            {lang === 'hi' ? 'जीवन क्षेत्र ज्योतिष विश्लेषण' : 'Love, Marriage, Career, Education & Finance'}
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            {lang === 'hi'
              ? 'आपकी कुंडली के विशिष्ट भावों और कारक ग्रहों पर आधारित विश्लेषण'
              : 'Computed from your chart’s relevant Bhavas (houses) and natural Karaka planets.'}
          </p>
        </div>

        {charts.length > 0 && (
          <select
            className="input-cosmic !w-auto"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            aria-label="Select Kundli for Life Analysis"
          >
            {charts.map((c) => (
              <option key={c.id} value={c.id} className="bg-slate-900">
                {c.input.name} ({c.lagnaEn.split(' ')[0]})
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Domain Tabs */}
      <div className="flex flex-wrap gap-2">
        {DOMAIN_CONFIG.map((d) => {
          const Icon = d.icon;
          const active = activeDomain === d.key;
          return (
            <button
              key={d.key}
              type="button"
              onClick={() => setActiveDomain(d.key)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'border-amber-400 bg-amber-400 text-slate-950 font-semibold'
                  : 'border-amber-400/20 bg-slate-950/70 text-slate-200 hover:border-amber-400/50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {lang === 'hi' ? d.titleHi : d.titleEn}
            </button>
          );
        })}
      </div>

      {activeChart ? (
        <div className="surface-panel rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-amber-400/15 pb-5">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                {lang === 'hi' ? domain.titleHi : domain.titleEn} · {activeChart.input.name}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                {lang === 'hi' ? 'लग्न:' : 'Lagna:'}{' '}
                {lang === 'hi' ? activeChart.lagnaHi : activeChart.lagnaEn} ·{' '}
                {lang === 'hi' ? 'प्रमुख कारक:' : 'Primary Karaka:'}{' '}
                {karakaPlanet && (
                  <span className="text-amber-200">
                    {lang === 'hi' ? karakaPlanet.nameHi : karakaPlanet.nameEn} (House {karakaPlanet.house})
                  </span>
                )}
              </p>
            </div>
            <Link to="/ai-astrologer" className="btn-gold !py-2 !px-4 text-xs">
              {lang === 'hi' ? 'AI ज्योतिषी से गहराई से पूछें' : 'Ask AI Astrologer'}
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {houseInfos.map((info) => (
              <div key={info.house} className="surface-subtle rounded-2xl p-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-display text-lg font-bold text-amber-200">
                    {lang === 'hi' ? `भाव ${info.house}` : `House ${info.house}`} ·{' '}
                    {lang === 'hi' ? info.rashi.nameHi : info.rashi.vedicEn}
                  </span>
                  <span className="text-xs text-slate-400">
                    {lang === 'hi' ? `स्वामी: ${info.rashi.rulerHi}` : `Lord: ${info.rashi.rulerEn}`}
                  </span>
                </div>
                <p className="text-sm text-slate-300">
                  {info.occupants.length > 0
                    ? lang === 'hi'
                      ? `स्थित ग्रह: ${info.occupants.map((o) => `${o.nameHi} (${o.formattedDegree})`).join(', ')}`
                      : `Occupied by: ${info.occupants.map((o) => `${o.nameEn} at ${o.formattedDegree}`).join(', ')}`
                    : lang === 'hi'
                      ? `इस भाव में कोई ग्रह स्थित नहीं है; राशि स्वामी ${info.rashi.rulerHi} का प्रभाव मुख्य रहेगा।`
                      : `No planets directly occupy this Bhava; outcomes flow primarily through sign lord ${info.rashi.rulerEn}.`}
                </p>
              </div>
            ))}
          </div>

          {karakaPlanet && (
            <div className="pt-2 border-t border-amber-400/15 text-sm leading-relaxed text-slate-200">
              <strong className="text-amber-200">
                {lang === 'hi' ? 'कारक ग्रह व्याख्या: ' : 'Karaka Interpretation: '}
              </strong>
              {lang === 'hi'
                ? `${karakaPlanet.nameHi} आपकी कुंडली के ${karakaPlanet.house}वें भाव (${karakaPlanet.rashiHi}, ${karakaPlanet.nakshatraHi} नक्षत्र) में स्थित हैं। यह इस जीवन क्षेत्र में आपकी स्वाभाविक प्रवृत्ति और अवसरों को दिशा देते हैं।`
                : `${karakaPlanet.nameEn} is placed in House ${karakaPlanet.house} (${karakaPlanet.rashiEn}) in ${karakaPlanet.nakshatraEn} Nakshatra, shaping your long-term growth and expression in ${domain.titleEn.toLowerCase()}.`}
            </div>
          )}
        </div>
      ) : (
        <div className="surface-panel rounded-2xl p-8 text-center space-y-3">
          <p className="text-slate-300">
            {lang === 'hi'
              ? 'विश्लेषण के लिए कृपया पहले अपनी जन्म कुंडली बनाएं।'
              : 'Generate a Kundli first to view personalized house analysis.'}
          </p>
          <Link to="/kundli" className="btn-gold">
            {lang === 'hi' ? 'कुंडली बनाएं' : 'Create Kundli'}
          </Link>
        </div>
      )}

      <DisclaimerBanner />
    </div>
  );
};
