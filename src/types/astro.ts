export type Language = 'en' | 'hi';

export interface CityOption {
  name: string;
  stateOrCountry: string;
  latitude: number;
  longitude: number;
  timezoneOffset: number;
}

export interface BirthInput {
  name: string;
  dob: string;
  birthTime: string;
  locationName: string;
  latitude: number;
  longitude: number;
  timezoneOffset: number;
}

export interface PlanetaryPosition {
  id: 'Sun' | 'Moon' | 'Mars' | 'Mercury' | 'Jupiter' | 'Venus' | 'Saturn' | 'Rahu' | 'Ketu';
  nameEn: string;
  nameHi: string;
  symbol: string;
  tropicalLongitude: number;
  siderealLongitude: number;
  rashiIndex: number;
  rashiEn: string;
  rashiHi: string;
  degreeInSign: number;
  formattedDegree: string;
  nakshatraIndex: number;
  nakshatraEn: string;
  nakshatraHi: string;
  pada: number;
  house: number;
  isRetrograde: boolean;
}

export interface KundliData {
  id?: string;
  input: BirthInput;
  ayanamsaDeg: number;
  lagnaLongitude: number;
  lagnaRashiIndex: number;
  lagnaEn: string;
  lagnaHi: string;
  lagnaNakshatraEn: string;
  lagnaNakshatraHi: string;
  moonRashiIndex: number;
  moonRashiEn: string;
  moonRashiHi: string;
  sunRashiIndex: number;
  sunRashiEn: string;
  sunRashiHi: string;
  janmaNakshatraIndex: number;
  janmaNakshatraEn: string;
  janmaNakshatraHi: string;
  janmaNakshatraPada: number;
  janmaNakshatraLord: string;
  planets: PlanetaryPosition[];
  isManglik: boolean;
  manglikReasonEn: string;
  manglikReasonHi: string;
  createdAt?: string;
}

export interface PanchangData {
  dateStr: string;
  locationName: string;
  varaEn: string;
  varaHi: string;
  varaLord: string;
  sunrise: string;
  sunset: string;
  tithiNumber: number;
  tithiNameEn: string;
  tithiNameHi: string;
  pakshaEn: 'Shukla Paksha' | 'Krishna Paksha';
  pakshaHi: 'शुक्ल पक्ष' | 'कृष्ण पक्ष';
  nakshatraNameEn: string;
  nakshatraNameHi: string;
  nakshatraPada: number;
  yogaNameEn: string;
  yogaNameHi: string;
  karanaNameEn: string;
  karanaNameHi: string;
  moonRashiEn: string;
  moonRashiHi: string;
  moonIlluminationPct: number;
  rahuKaal: string;
  abhijitMuhurat: string;
}

export interface AshtakootScore {
  nameEn: string;
  nameHi: string;
  maxPoints: number;
  obtainedPoints: number;
  descriptionEn: string;
  descriptionHi: string;
}

export interface CompatibilityResult {
  partnerA: KundliData;
  partnerB: KundliData;
  totalScore: number;
  maxScore: 36;
  verdictEn: string;
  verdictHi: string;
  kootas: AshtakootScore[];
  manglikSummaryEn: string;
  manglikSummaryHi: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface ChatSession {
  id: string;
  title: string;
  chartId?: string;
  messages: ChatMessage[];
  updatedAt: string;
}

export interface SavedReport {
  id: string;
  chartName: string;
  reportType: 'life' | 'career' | 'marriage' | 'finance' | 'compatibility';
  language: Language;
  content: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  preferredLanguage: Language;
  isAdmin: boolean;
  isDemo?: boolean;
}

export interface CmsAnnouncement {
  key: string;
  titleEn: string;
  titleHi: string;
  bodyEn: string;
  bodyHi: string;
  isActive: boolean;
}

export type ConsultantType = 'ai' | 'astrologer';
export type PaymentMethod = 'cashfree' | 'upi' | 'card' | 'wallet';

export interface CashfreeCreateOrderResult {
  orderId: string;
  paymentSessionId: string;
  amountInr: number;
  minutes: number;
  cashfreeEnv: 'sandbox' | 'production';
  cashfreeConfigured: boolean;
}

export interface AstrologerProfile {
  id: string;
  type: ConsultantType;
  nameEn: string;
  nameHi: string;
  initials: string;
  titleEn: string;
  titleHi: string;
  specialtiesEn: string[];
  specialtiesHi: string[];
  languagesEn: string;
  languagesHi: string;
  experienceYears: number;
  rating: string;
  consultationsCount: string;
  ratePerMinInr: number;
  isAvailable: boolean;
  bioEn: string;
  bioHi: string;
}

export interface ConsultationSession {
  id: string;
  consultantType: ConsultantType;
  consultantId: string;
  consultantName: string;
  minutes: number;
  ratePerMin: number;
  amountInr: number;
  paymentMethod: PaymentMethod;
  paymentRef: string;
  orderId?: string;
  birthSummary?: {
    name: string;
    dob: string;
    birthTime: string;
    location: string;
    lagna: string;
    moonRashi: string;
    sunRashi: string;
    nakshatra: string;
    planetsSummary: string;
  };
  startedAt: number;
  expiresAt: number;
  remainingSeconds: number;
  isExpired: boolean;
}
