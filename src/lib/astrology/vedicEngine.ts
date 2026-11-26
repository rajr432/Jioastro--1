import * as Astronomy from 'astronomy-engine';
import { BirthInput, KundliData, PanchangData, PlanetaryPosition } from '../../types/astro';
import { KARANAS, NAKSHATRAS, NITYA_YOGAS, RASHIS, TITHIS, VARAS } from './constants';

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

export function norm360(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

export function formatDegreeInSign(degInSign: number): string {
  const d = Math.floor(degInSign);
  const mFloat = (degInSign - d) * 60;
  const m = Math.floor(mFloat);
  return `${d.toString().padStart(2, '0')}°${m.toString().padStart(2, '0')}'`;
}

export function localToUtcDate(dob: string, timeStr: string, tzOffsetHours: number): Date {
  const [y, m, d] = dob.split('-').map(Number);
  const [hh, mm] = (timeStr || '12:00').split(':').map(Number);
  const utcMs = Date.UTC(y, m - 1, d, hh, mm, 0) - tzOffsetHours * 3600 * 1000;
  return new Date(utcMs);
}

export function getLahiriAyanamsa(time: Astronomy.AstroTime): number {
  const yearsSinceJ2000 = time.ut / 365.25;
  return 23.8546 + (50.290966 / 3600) * yearsSinceJ2000;
}

export function getTropicalLongitude(body: Astronomy.Body, time: Astronomy.AstroTime): number {
  if (body === Astronomy.Body.Sun) {
    return norm360(Astronomy.SunPosition(time).elon);
  }
  if (body === Astronomy.Body.Moon) {
    return norm360(Astronomy.EclipticGeoMoon(time).lon);
  }
  const vec = Astronomy.GeoVector(body, time, true);
  return norm360(Astronomy.Ecliptic(vec).elon);
}

export function getMeanRahuTropical(time: Astronomy.AstroTime): number {
  const T = time.ut / 36525.0;
  const omega =
    125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000.0;
  return norm360(omega);
}

export function getTropicalAscendant(
  time: Astronomy.AstroTime,
  latitude: number,
  longitude: number
): number {
  const gstHours = Astronomy.SiderealTime(time);
  const lstDeg = norm360(gstHours * 15 + longitude);
  const theta = lstDeg * DEG2RAD;
  const eps = Astronomy.e_tilt(time).tobl * DEG2RAD;
  const phi = latitude * DEG2RAD;

  const ascRad = Math.atan2(
    Math.cos(theta),
    -(Math.sin(theta) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))
  );
  return norm360(ascRad * RAD2DEG);
}

export function getNakshatraInfo(siderealLon: number) {
  const span = 360 / 27;
  const idx = Math.floor(norm360(siderealLon) / span) % 27;
  const posInNak = norm360(siderealLon) - idx * span;
  const pada = Math.floor(posInNak / (span / 4)) + 1;
  return { meta: NAKSHATRAS[idx], pada: Math.min(4, Math.max(1, pada)) };
}

export function calculateKundli(input: BirthInput): KundliData {
  const utcDate = localToUtcDate(input.dob, input.birthTime, input.timezoneOffset);
  const time = Astronomy.MakeTime(utcDate);
  const ayanamsaDeg = getLahiriAyanamsa(time);

  const tropAsc = getTropicalAscendant(time, input.latitude, input.longitude);
  const sidAsc = norm360(tropAsc - ayanamsaDeg);
  const lagnaRashiIndex = Math.floor(sidAsc / 30) % 12;
  const lagnaNak = getNakshatraInfo(sidAsc);

  const bodies: Array<{
    id: PlanetaryPosition['id'];
    body?: Astronomy.Body;
    nameEn: string;
    nameHi: string;
    symbol: string;
  }> = [
    { id: 'Sun', body: Astronomy.Body.Sun, nameEn: 'Sun (Surya)', nameHi: 'सूर्य', symbol: '☉' },
    { id: 'Moon', body: Astronomy.Body.Moon, nameEn: 'Moon (Chandra)', nameHi: 'चंद्र', symbol: '☽' },
    { id: 'Mars', body: Astronomy.Body.Mars, nameEn: 'Mars (Mangal)', nameHi: 'मंगल', symbol: '♂' },
    { id: 'Mercury', body: Astronomy.Body.Mercury, nameEn: 'Mercury (Budh)', nameHi: 'बुध', symbol: '☿' },
    { id: 'Jupiter', body: Astronomy.Body.Jupiter, nameEn: 'Jupiter (Guru)', nameHi: 'बृहस्पति', symbol: '♃' },
    { id: 'Venus', body: Astronomy.Body.Venus, nameEn: 'Venus (Shukra)', nameHi: 'शुक्र', symbol: '♀' },
    { id: 'Saturn', body: Astronomy.Body.Saturn, nameEn: 'Saturn (Shani)', nameHi: 'शनि', symbol: '♄' },
    { id: 'Rahu', nameEn: 'Rahu (North Node)', nameHi: 'राहु', symbol: '☊' },
    { id: 'Ketu', nameEn: 'Ketu (South Node)', nameHi: 'केतु', symbol: '☋' },
  ];

  const timePlus = Astronomy.MakeTime(new Date(utcDate.getTime() + 6 * 3600 * 1000));
  const rahuTrop = getMeanRahuTropical(time);

  const planets: PlanetaryPosition[] = bodies.map((item) => {
    let tropLon = 0;
    let isRetrograde = false;

    if (item.id === 'Rahu') {
      tropLon = rahuTrop;
      isRetrograde = true;
    } else if (item.id === 'Ketu') {
      tropLon = norm360(rahuTrop + 180);
      isRetrograde = true;
    } else if (item.body) {
      tropLon = getTropicalLongitude(item.body, time);
      if (item.id !== 'Sun' && item.id !== 'Moon') {
        const laterLon = getTropicalLongitude(item.body, timePlus);
        let diff = laterLon - tropLon;
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        isRetrograde = diff < 0;
      }
    }

    const sidLon = norm360(tropLon - ayanamsaDeg);
    const rashiIndex = Math.floor(sidLon / 30) % 12;
    const degreeInSign = sidLon % 30;
    const nak = getNakshatraInfo(sidLon);
    const house = ((rashiIndex - lagnaRashiIndex + 12) % 12) + 1;

    return {
      id: item.id,
      nameEn: item.nameEn,
      nameHi: item.nameHi,
      symbol: item.symbol,
      tropicalLongitude: tropLon,
      siderealLongitude: sidLon,
      rashiIndex,
      rashiEn: RASHIS[rashiIndex].vedicEn,
      rashiHi: RASHIS[rashiIndex].nameHi,
      degreeInSign,
      formattedDegree: formatDegreeInSign(degreeInSign),
      nakshatraIndex: nak.meta.index,
      nakshatraEn: nak.meta.en,
      nakshatraHi: nak.meta.hi,
      pada: nak.pada,
      house,
      isRetrograde,
    };
  });

  const moon = planets.find((p) => p.id === 'Moon')!;
  const sun = planets.find((p) => p.id === 'Sun')!;
  const mars = planets.find((p) => p.id === 'Mars')!;

  const manglikHouses = [1, 2, 4, 7, 8, 12];
  const isManglik = manglikHouses.includes(mars.house);

  return {
    input,
    ayanamsaDeg,
    lagnaLongitude: sidAsc,
    lagnaRashiIndex,
    lagnaEn: `${RASHIS[lagnaRashiIndex].vedicEn} (${RASHIS[lagnaRashiIndex].westernEn})`,
    lagnaHi: RASHIS[lagnaRashiIndex].nameHi,
    lagnaNakshatraEn: lagnaNak.meta.en,
    lagnaNakshatraHi: lagnaNak.meta.hi,
    moonRashiIndex: moon.rashiIndex,
    moonRashiEn: `${RASHIS[moon.rashiIndex].vedicEn} (${RASHIS[moon.rashiIndex].westernEn})`,
    moonRashiHi: RASHIS[moon.rashiIndex].nameHi,
    sunRashiIndex: sun.rashiIndex,
    sunRashiEn: `${RASHIS[sun.rashiIndex].vedicEn} (${RASHIS[sun.rashiIndex].westernEn})`,
    sunRashiHi: RASHIS[sun.rashiIndex].nameHi,
    janmaNakshatraIndex: moon.nakshatraIndex,
    janmaNakshatraEn: moon.nakshatraEn,
    janmaNakshatraHi: moon.nakshatraHi,
    janmaNakshatraPada: moon.pada,
    janmaNakshatraLord: NAKSHATRAS[moon.nakshatraIndex].lord,
    planets,
    isManglik,
    manglikReasonEn: isManglik
      ? `Mars is placed in House ${mars.house} from Lagna (${RASHIS[mars.rashiIndex].vedicEn}), indicating Manglik Yoga.`
      : `Mars is placed in House ${mars.house} from Lagna — No Manglik Dosha from Lagna.`,
    manglikReasonHi: isManglik
      ? `लग्न से ${mars.house}वें भाव में मंगल स्थित होने के कारण मांगलिक योग बनता है।`
      : `लग्न से ${mars.house}वें भाव में मंगल है — लग्न से मांगलिक दोष नहीं है।`,
  };
}

function formatLocalTimeFromAstro(astroTime: Astronomy.AstroTime, tzOffsetHours: number): string {
  const ms = astroTime.date.getTime() + tzOffsetHours * 3600 * 1000;
  const d = new Date(ms);
  const hh = d.getUTCHours().toString().padStart(2, '0');
  const mm = d.getUTCMinutes().toString().padStart(2, '0');
  return `${hh}:${mm}`;
}

export function calculatePanchang(
  dateStr: string,
  locationName: string,
  latitude: number,
  longitude: number,
  tzOffsetHours: number
): PanchangData {
  const utcDate = localToUtcDate(dateStr, '06:00', tzOffsetHours);
  const startMidnightUtc = localToUtcDate(dateStr, '00:05', tzOffsetHours);
  const observer = new Astronomy.Observer(latitude, longitude, 0);

  const sunriseAstro = Astronomy.SearchRiseSet(
    Astronomy.Body.Sun,
    observer,
    +1,
    Astronomy.MakeTime(startMidnightUtc),
    1
  );
  const sunsetAstro = Astronomy.SearchRiseSet(
    Astronomy.Body.Sun,
    observer,
    -1,
    sunriseAstro || Astronomy.MakeTime(utcDate),
    1
  );

  const evalTime = sunriseAstro || Astronomy.MakeTime(utcDate);
  const ayanamsa = getLahiriAyanamsa(evalTime);

  const sunSid = norm360(getTropicalLongitude(Astronomy.Body.Sun, evalTime) - ayanamsa);
  const moonSid = norm360(getTropicalLongitude(Astronomy.Body.Moon, evalTime) - ayanamsa);

  const diff = norm360(moonSid - sunSid);
  const tithiIndex0 = Math.floor(diff / 12);
  const tithiNumber = tithiIndex0 + 1;
  const isShukla = tithiNumber <= 15;
  const pakshaEn = isShukla ? 'Shukla Paksha' : 'Krishna Paksha';
  const pakshaHi = isShukla ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष';

  const tithiMeta =
    tithiNumber === 15
      ? TITHIS[14]
      : tithiNumber === 30
        ? TITHIS[15]
        : TITHIS[(tithiNumber - 1) % 15];

  const nak = getNakshatraInfo(moonSid);
  const yogaIdx = Math.floor(norm360(sunSid + moonSid) / (360 / 27)) % 27;
  const yogaMeta = NITYA_YOGAS[yogaIdx];

  const karanaHalfIdx = Math.floor(diff / 6);
  let karanaMeta: { en: string; hi: string };
  if (karanaHalfIdx === 0) karanaMeta = KARANAS.fixed[3];
  else if (karanaHalfIdx === 57) karanaMeta = KARANAS.fixed[0];
  else if (karanaHalfIdx === 58) karanaMeta = KARANAS.fixed[1];
  else if (karanaHalfIdx === 59) karanaMeta = KARANAS.fixed[2];
  else karanaMeta = KARANAS.movable[(karanaHalfIdx - 1) % 7];

  const moonRashiIdx = Math.floor(moonSid / 30) % 12;
  const dayOfWeek = new Date(`${dateStr}T12:00:00Z`).getUTCDay();
  const vara = VARAS[dayOfWeek];

  const illum = Math.round(Astronomy.Illumination(Astronomy.Body.Moon, evalTime).phase_fraction * 100);

  let rahuKaal = '12:00 – 13:30';
  let abhijitMuhurat = '11:45 – 12:33';
  if (sunriseAstro && sunsetAstro) {
    const riseMs = sunriseAstro.date.getTime();
    const setMs = sunsetAstro.date.getTime();
    const segment = (setMs - riseMs) / 8;
    const rahuSlotMap = [7, 1, 6, 4, 5, 3, 2];
    const slot = rahuSlotMap[dayOfWeek];
    const rkStart = Astronomy.MakeTime(new Date(riseMs + slot * segment));
    const rkEnd = Astronomy.MakeTime(new Date(riseMs + (slot + 1) * segment));
    rahuKaal = `${formatLocalTimeFromAstro(rkStart, tzOffsetHours)} – ${formatLocalTimeFromAstro(rkEnd, tzOffsetHours)}`;

    const midMs = (riseMs + setMs) / 2;
    const abStart = Astronomy.MakeTime(new Date(midMs - 24 * 60 * 1000));
    const abEnd = Astronomy.MakeTime(new Date(midMs + 24 * 60 * 1000));
    abhijitMuhurat = `${formatLocalTimeFromAstro(abStart, tzOffsetHours)} – ${formatLocalTimeFromAstro(abEnd, tzOffsetHours)}`;
  }

  return {
    dateStr,
    locationName,
    varaEn: vara.en,
    varaHi: vara.hi,
    varaLord: vara.lord,
    sunrise: sunriseAstro ? formatLocalTimeFromAstro(sunriseAstro, tzOffsetHours) : '06:15',
    sunset: sunsetAstro ? formatLocalTimeFromAstro(sunsetAstro, tzOffsetHours) : '18:15',
    tithiNumber,
    tithiNameEn: tithiMeta.en,
    tithiNameHi: tithiMeta.hi,
    pakshaEn,
    pakshaHi,
    nakshatraNameEn: nak.meta.en,
    nakshatraNameHi: nak.meta.hi,
    nakshatraPada: nak.pada,
    yogaNameEn: yogaMeta.en,
    yogaNameHi: yogaMeta.hi,
    karanaNameEn: karanaMeta.en,
    karanaNameHi: karanaMeta.hi,
    moonRashiEn: RASHIS[moonRashiIdx].vedicEn,
    moonRashiHi: RASHIS[moonRashiIdx].nameHi,
    moonIlluminationPct: illum,
    rahuKaal,
    abhijitMuhurat,
  };
}

export function getCurrentTransits() {
  const now = Astronomy.MakeTime(new Date());
  const ayanamsa = getLahiriAyanamsa(now);
  const bodies = [
    { id: 'Sun', body: Astronomy.Body.Sun, symbol: '☉' },
    { id: 'Moon', body: Astronomy.Body.Moon, symbol: '☽' },
    { id: 'Mars', body: Astronomy.Body.Mars, symbol: '♂' },
    { id: 'Mercury', body: Astronomy.Body.Mercury, symbol: '☿' },
    { id: 'Jupiter', body: Astronomy.Body.Jupiter, symbol: '♃' },
    { id: 'Venus', body: Astronomy.Body.Venus, symbol: '♀' },
    { id: 'Saturn', body: Astronomy.Body.Saturn, symbol: '♄' },
  ] as const;

  return bodies.map((b) => {
    const sid = norm360(getTropicalLongitude(b.body, now) - ayanamsa);
    const rIdx = Math.floor(sid / 30) % 12;
    return {
      id: b.id,
      symbol: b.symbol,
      rashiIndex: rIdx,
      rashiEn: RASHIS[rIdx].vedicEn,
      rashiHi: RASHIS[rIdx].nameHi,
      degree: formatDegreeInSign(sid % 30),
    };
  });
}
