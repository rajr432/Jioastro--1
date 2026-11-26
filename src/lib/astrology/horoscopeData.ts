import { RASHIS } from './constants';
import { getCurrentTransits } from './vedicEngine';

export type HoroscopePeriod = 'daily' | 'weekly' | 'monthly';

export interface SignHoroscope {
  slug: string;
  score: number;
  summaryEn: string;
  summaryHi: string;
  loveEn: string;
  loveHi: string;
  careerEn: string;
  careerHi: string;
  wellnessEn: string;
  wellnessHi: string;
}

export function getTransitHoroscope(slug: string, period: HoroscopePeriod): SignHoroscope {
  const rashi = RASHIS.find((r) => r.slug === slug) || RASHIS[0];
  const transits = getCurrentTransits();
  const moonTransit = transits.find((t) => t.id === 'Moon')!;
  const jupiterTransit = transits.find((t) => t.id === 'Jupiter')!;
  const sunTransit = transits.find((t) => t.id === 'Sun')!;

  const moonHouse = ((moonTransit.rashiIndex - rashi.index + 12) % 12) + 1;
  const jupHouse = ((jupiterTransit.rashiIndex - rashi.index + 12) % 12) + 1;
  const sunHouse = ((sunTransit.rashiIndex - rashi.index + 12) % 12) + 1;

  const auspiciousHouses = [1, 3, 6, 10, 11];
  const jupGood = [2, 5, 7, 9, 11].includes(jupHouse);
  const moonGood = auspiciousHouses.includes(moonHouse);

  const periodBonus = period === 'daily' ? 0 : period === 'weekly' ? 3 : 5;
  const baseScore = 72 + (moonGood ? 14 : 4) + (jupGood ? 10 : 3) + periodBonus;
  const periodLabelEn =
    period === 'daily' ? 'Today' : period === 'weekly' ? 'This Week' : 'This Month';
  const periodLabelHi =
    period === 'daily' ? 'आज' : period === 'weekly' ? 'इस सप्ताह' : 'इस माह';

  return {
    slug: rashi.slug,
    score: Math.min(98, baseScore),
    summaryEn: `${periodLabelEn}, the transiting Moon in ${moonTransit.rashiEn} activates your ${moonHouse}th house while Jupiter in ${jupiterTransit.rashiEn} influences your ${jupHouse}th house. ${
      moonGood
        ? 'Momentum favors clear decisions, constructive conversations, and steady progress.'
        : 'Take a mindful pace, prioritize rest, and let clarity guide important choices.'
    }`,
    summaryHi: `${periodLabelHi} गोचर चंद्रमा ${moonTransit.rashiHi} में होकर आपके ${moonHouse}वें भाव को सक्रिय कर रहा है और गुरु ${jupiterTransit.rashiHi} में ${jupHouse}वें भाव को प्रभावित कर रहे हैं। ${
      moonGood
        ? 'समय स्पष्ट निर्णय, सकारात्मक संवाद और प्रगति के लिए अनुकूल है।'
        : 'धैर्य रखें, मानसिक शांति को प्राथमिकता दें और सोच-समझकर कदम बढ़ाएं।'
    }`,
    loveEn: `With ${rashi.rulerEn} guiding your core nature and Sun transiting your ${sunHouse}th house, heartfelt listening strengthens bonds.`,
    loveHi: `आपके राशि स्वामी ${rashi.rulerHi} और ${sunHouse}वें भाव में सूर्य के प्रभाव से संबंधों में संवेदनशील संवाद मधुरता लाएगा।`,
    careerEn: `${
      jupGood
        ? 'Jupiter supports recognition, learning, and collaborative breakthroughs at work.'
        : 'Focus on methodical execution and organizing long-term priorities.'
    }`,
    careerHi: `${
      jupGood
        ? 'कार्यक्षेत्र में बृहस्पति की शुभ दृष्टि नई सीख और सम्मान के अवसर दे रही है।'
        : 'कार्यों को व्यवस्थित ढंग से पूरा करने और दीर्घकालिक योजना पर ध्यान दें।'
    }`,
    wellnessEn: `Balance your ${rashi.elementEn.toLowerCase()} energy with hydration, breathwork, and mindful pauses.`,
    wellnessHi: `अपने ${rashi.elementHi} तत्व को संतुलित रखने के लिए प्राणायाम, पर्याप्त जल और विश्राम का ध्यान रखें।`,
  };
}
