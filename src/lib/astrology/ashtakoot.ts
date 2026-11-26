import { AshtakootScore, CompatibilityResult, KundliData } from '../../types/astro';
import { NAKSHATRAS, RASHIS } from './constants';

const SIGN_LORD = [
  'Mars',
  'Venus',
  'Mercury',
  'Moon',
  'Sun',
  'Mercury',
  'Venus',
  'Mars',
  'Jupiter',
  'Saturn',
  'Saturn',
  'Jupiter',
];

function getVarnaRank(rashiIdx: number): number {
  if ([3, 7, 11].includes(rashiIdx)) return 4;
  if ([0, 4, 8].includes(rashiIdx)) return 3;
  if ([1, 5, 9].includes(rashiIdx)) return 2;
  return 1;
}

const FRIENDS: Record<string, string[]> = {
  Sun: ['Moon', 'Mars', 'Jupiter'],
  Moon: ['Sun', 'Mercury'],
  Mars: ['Sun', 'Moon', 'Jupiter'],
  Mercury: ['Sun', 'Venus'],
  Jupiter: ['Sun', 'Moon', 'Mars'],
  Venus: ['Mercury', 'Saturn'],
  Saturn: ['Mercury', 'Venus'],
};

const ENEMIES: Record<string, string[]> = {
  Sun: ['Venus', 'Saturn'],
  Moon: [],
  Mars: ['Mercury'],
  Mercury: ['Moon'],
  Jupiter: ['Mercury', 'Venus'],
  Venus: ['Sun', 'Moon'],
  Saturn: ['Sun', 'Moon', 'Mars'],
};

function relation(a: string, b: string): number {
  if (a === b) return 1;
  if (FRIENDS[a]?.includes(b)) return 1;
  if (ENEMIES[a]?.includes(b)) return -1;
  return 0;
}

export function calculateAshtakoot(partnerA: KundliData, partnerB: KundliData): CompatibilityResult {
  const rA = partnerA.moonRashiIndex;
  const rB = partnerB.moonRashiIndex;
  const nA = partnerA.janmaNakshatraIndex;
  const nB = partnerB.janmaNakshatraIndex;
  const nakA = NAKSHATRAS[nA];
  const nakB = NAKSHATRAS[nB];

  const varnaPts = getVarnaRank(rB) >= getVarnaRank(rA) ? 1 : 0;
  const vashyaPts = rA === rB ? 2 : Math.abs(rA - rB) % 3 === 0 ? 1 : 1.5;

  const countAB = ((nB - nA + 27) % 27) % 9;
  const countBA = ((nA - nB + 27) % 27) % 9;
  const inauspiciousTara = [2, 4, 6];
  const goodAB = !inauspiciousTara.includes(countAB);
  const goodBA = !inauspiciousTara.includes(countBA);
  const taraPts = goodAB && goodBA ? 3 : goodAB || goodBA ? 1.5 : 0;

  const yoniPts = nakA.yoni === nakB.yoni ? 4 : (nakA.yoni + nakB.yoni) % 2 === 0 ? 3 : 2;

  const lordA = SIGN_LORD[rA];
  const lordB = SIGN_LORD[rB];
  const relAB = relation(lordA, lordB);
  const relBA = relation(lordB, lordA);
  let maitriPts = 0;
  if (lordA === lordB) maitriPts = 5;
  else if (relAB === 1 && relBA === 1) maitriPts = 5;
  else if ((relAB === 1 && relBA === 0) || (relAB === 0 && relBA === 1)) maitriPts = 4;
  else if (relAB === 0 && relBA === 0) maitriPts = 3;
  else if ((relAB === 1 && relBA === -1) || (relAB === -1 && relBA === 1)) maitriPts = 1;

  let ganaPts = 0;
  if (nakA.gana === nakB.gana) ganaPts = 6;
  else if (
    (nakA.gana === 'Deva' && nakB.gana === 'Manushya') ||
    (nakA.gana === 'Manushya' && nakB.gana === 'Deva')
  ) {
    ganaPts = 5;
  } else if (nakA.gana === 'Rakshasa' || nakB.gana === 'Rakshasa') {
    ganaPts = nakA.gana === 'Manushya' || nakB.gana === 'Manushya' ? 1 : 0;
  }

  const rDiff = ((rB - rA + 12) % 12) + 1;
  const bhakootDoshaDiffs = [2, 12, 5, 9, 6, 8];
  const bhakootPts = bhakootDoshaDiffs.includes(rDiff) ? 0 : 7;

  const nadiPts = nakA.nadi !== nakB.nadi ? 8 : 0;

  const kootas: AshtakootScore[] = [
    {
      nameEn: 'Varna',
      nameHi: 'वर्ण',
      maxPoints: 1,
      obtainedPoints: varnaPts,
      descriptionEn: 'Spiritual ego & work-ethic alignment',
      descriptionHi: 'आध्यात्मिक और कार्य-स्वभाव का तालमेल',
    },
    {
      nameEn: 'Vashya',
      nameHi: 'वश्य',
      maxPoints: 2,
      obtainedPoints: vashyaPts,
      descriptionEn: 'Mutual attraction & harmony',
      descriptionHi: 'परस्पर आकर्षण और सामंजस्य',
    },
    {
      nameEn: 'Tara',
      nameHi: 'तारा',
      maxPoints: 3,
      obtainedPoints: taraPts,
      descriptionEn: 'Birth star fortune & health synergy',
      descriptionHi: 'जन्म नक्षत्र भाग्य और स्वास्थ्य योग',
    },
    {
      nameEn: 'Yoni',
      nameHi: 'योनि',
      maxPoints: 4,
      obtainedPoints: yoniPts,
      descriptionEn: 'Physical & temperamental intimacy',
      descriptionHi: 'स्वभाव और दांपत्य अनुकूलता',
    },
    {
      nameEn: 'Graha Maitri',
      nameHi: 'ग्रह मैत्री',
      maxPoints: 5,
      obtainedPoints: maitriPts,
      descriptionEn: `Moon lord friendship (${lordA} & ${lordB})`,
      descriptionHi: `राशि स्वामी मित्रता (${lordA} और ${lordB})`,
    },
    {
      nameEn: 'Gana',
      nameHi: 'गण',
      maxPoints: 6,
      obtainedPoints: ganaPts,
      descriptionEn: `Temperament (${nakA.gana} & ${nakB.gana})`,
      descriptionHi: `प्रवृत्ति व स्वभाव (${nakA.gana} व ${nakB.gana})`,
    },
    {
      nameEn: 'Bhakoot',
      nameHi: 'भकूट',
      maxPoints: 7,
      obtainedPoints: bhakootPts,
      descriptionEn: `Moon sign spacing (${RASHIS[rA].vedicEn} & ${RASHIS[rB].vedicEn})`,
      descriptionHi: `राशि अंतर (${RASHIS[rA].vedicEn} और ${RASHIS[rB].vedicEn})`,
    },
    {
      nameEn: 'Nadi',
      nameHi: 'नाड़ी',
      maxPoints: 8,
      obtainedPoints: nadiPts,
      descriptionEn: `Vital energy & progeny (${nakA.nadi} & ${nakB.nadi})`,
      descriptionHi: `स्वास्थ्य व ऊर्जा प्रवाह (${nakA.nadi} और ${nakB.nadi})`,
    },
  ];

  const totalScore = Number(kootas.reduce((acc, k) => acc + k.obtainedPoints, 0).toFixed(1));

  let verdictEn = 'Challenging Match — Requires conscious understanding & deeper chart analysis.';
  let verdictHi = 'सामान्य से कम मिलान — गहन कुंडली विश्लेषण और आपसी समझ आवश्यक है।';
  if (totalScore >= 28) {
    verdictEn = 'Uttam (Excellent) Match — Strong cosmic harmony across mind, values, and vitality.';
    verdictHi = 'उत्तम मिलान — मानसिक, भावनात्मक और जीवन ऊर्जा में श्रेष्ठ सामंजस्य।';
  } else if (totalScore >= 18) {
    verdictEn = 'Madhyam (Good) Match — Solid foundation for partnership with mutual respect.';
    verdictHi = 'शुभ और मध्यम मिलान — आपसी सम्मान के साथ सुखद साझेदारी का योग।';
  }

  const bothManglik = partnerA.isManglik && partnerB.isManglik;
  const neitherManglik = !partnerA.isManglik && !partnerB.isManglik;

  const manglikSummaryEn = neitherManglik
    ? 'Neither chart shows Lagna Manglik Dosha.'
    : bothManglik
      ? 'Both charts carry Manglik placement, which classically balances Mars energy.'
      : 'One chart shows Manglik placement while the other does not; consult full planetary aspects for cancellation (Mangal Dosha Bhanga).';

  const manglikSummaryHi = neitherManglik
    ? 'दोनों कुंडलियों में लग्न से मांगलिक दोष नहीं है।'
    : bothManglik
      ? 'दोनों कुंडलियों में मंगलिक योग होने से ऊर्जा का संतुलन बनता है।'
      : 'एक कुंडली में मांगलिक योग है; पूर्ण ग्रह दृष्टि से मांगलिक परिहार की जांच करें।';

  return {
    partnerA,
    partnerB,
    totalScore,
    maxScore: 36,
    verdictEn,
    verdictHi,
    kootas,
    manglikSummaryEn,
    manglikSummaryHi,
  };
}
