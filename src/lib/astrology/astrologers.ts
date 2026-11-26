import { AstrologerProfile, KundliData } from '../../types/astro';

export const RATE_PER_MIN_INR = 101;
export const WHATSAPP_RECHARGE_NUMBER = '919696823482';
export const WHATSAPP_DISPLAY_NUMBER = '+91 9696823482';

export const MINUTE_PACKAGES = [5, 10, 20, 30];

export const CONSULTANTS: AstrologerProfile[] = [
  {
    id: 'acharya-jyoti-ai',
    type: 'ai',
    nameEn: 'Acharya Jyoti (Gemini AI)',
    nameHi: 'आचार्य ज्योति (Gemini AI)',
    initials: 'AJ',
    titleEn: 'Live AI Vedic Astrologer · Instant Response',
    titleHi: 'लाइव AI वैदिक ज्योतिषी · त्वरित उत्तर',
    specialtiesEn: ['Janma Kundli', 'Career & Finance', 'Love & Marriage'],
    specialtiesHi: ['जन्म कुंडली', 'करियर व धन', 'प्रेम व विवाह'],
    languagesEn: 'English, Hindi',
    languagesHi: 'हिंदी, अंग्रेज़ी',
    experienceYears: 24,
    rating: '4.9',
    consultationsCount: '18,400+',
    ratePerMinInr: RATE_PER_MIN_INR,
    isAvailable: true,
    bioEn:
      'Powered by Gemini AI and strictly anchored to your astronomically calculated Lagna, Rashi, Nakshatra, and Navagraha coordinates.',
    bioHi:
      'Gemini AI द्वारा संचालित और आपकी वास्तविक खगोलीय कुंडली (लग्न, राशि, नक्षत्र, नवग्रह) पर आधारित त्वरित मार्गदर्शन।',
  },
  {
    id: 'acharya-raghavendra',
    type: 'astrologer',
    nameEn: 'Acharya Raghavendra Shastri',
    nameHi: 'आचार्य राघवेंद्र शास्त्री',
    initials: 'RS',
    titleEn: 'Senior Parashari & Kundli Acharya',
    titleHi: 'वरिष्ठ पाराशरी एवं कुंडली आचार्य',
    specialtiesEn: ['Vedic Kundli', 'Dasha Analysis', 'Career & Business'],
    specialtiesHi: ['वैदिक कुंडली', 'दशा विश्लेषण', 'करियर व व्यापार'],
    languagesEn: 'Hindi, English, Sanskrit',
    languagesHi: 'हिंदी, अंग्रेज़ी, संस्कृत',
    experienceYears: 18,
    rating: '4.9',
    consultationsCount: '9,200+',
    ratePerMinInr: RATE_PER_MIN_INR,
    isAvailable: true,
    bioEn:
      'Varanasi-trained Jyotish Acharya specializing in Lagna chart synthesis, Mahadasha timing, and practical Vedic remedies.',
    bioHi:
      'काशी परंपरा से प्रशिक्षित ज्योतिषाचार्य, जो लग्न कुंडली, महादशा और सरल वैदिक उपायों के विशेषज्ञ हैं।',
  },
  {
    id: 'pt-meenakshi-joshi',
    type: 'astrologer',
    nameEn: 'Pt. Meenakshi Joshi',
    nameHi: 'पं. मीनाक्षी जोशी',
    initials: 'MJ',
    titleEn: 'Marriage & Ashtakoot Compatibility Specialist',
    titleHi: 'विवाह एवं अष्टकूट मिलान विशेषज्ञ',
    specialtiesEn: ['Kundli Matching', 'Manglik Review', 'Relationships'],
    specialtiesHi: ['कुंडली मिलान', 'मांगलिक विचार', 'दांपत्य संबंध'],
    languagesEn: 'Hindi, English, Marathi',
    languagesHi: 'हिंदी, अंग्रेज़ी, मराठी',
    experienceYears: 14,
    rating: '4.8',
    consultationsCount: '6,850+',
    ratePerMinInr: RATE_PER_MIN_INR,
    isAvailable: true,
    bioEn:
      'Helps couples and families evaluate Ashtakoot Guna Milan, Navamsa strength, and relationship harmony with empathy.',
    bioHi:
      'अष्टकूट गुण मिलान, नवांश कुंडली और दांपत्य सामंजस्य के लिए संवेदनशील एवं स्पष्ट मार्गदर्शन।',
  },
  {
    id: 'acharya-vikramaditya',
    type: 'astrologer',
    nameEn: 'Acharya Vikramaditya Mishra',
    nameHi: 'आचार्य विक्रमादित्य मिश्र',
    initials: 'VM',
    titleEn: 'Finance, Property & Muhurat Advisor',
    titleHi: 'वित्त, संपत्ति एवं मुहूर्त परामर्शदाता',
    specialtiesEn: ['Wealth Houses', 'Panchang Muhurat', 'Vastu'],
    specialtiesHi: ['धन योग', 'पंचांग मुहूर्त', 'वास्तु'],
    languagesEn: 'Hindi, English',
    languagesHi: 'हिंदी, अंग्रेज़ी',
    experienceYears: 16,
    rating: '4.8',
    consultationsCount: '7,400+',
    ratePerMinInr: RATE_PER_MIN_INR,
    isAvailable: true,
    bioEn:
      'Focuses on 2nd/11th house wealth combinations, auspicious business Muhurats, and balanced Vastu alignments.',
    bioHi:
      'द्वितीय-एकादश भाव के धन योग, शुभ व्यापारिक मुहूर्त और संतुलित वास्तु के अनुभवी विशेषज्ञ।',
  },
  {
    id: 'dr-devika-sharma',
    type: 'astrologer',
    nameEn: 'Dr. Devika Sharma',
    nameHi: 'डॉ. देविका शर्मा',
    initials: 'DS',
    titleEn: 'Education, Overseas & Nakshatra Counselor',
    titleHi: 'शिक्षा, विदेश योग एवं नक्षत्र विशेषज्ञ',
    specialtiesEn: ['Education & Exams', 'Foreign Travel', 'Nakshatra'],
    specialtiesHi: ['शिक्षा व परीक्षा', 'विदेश यात्रा', 'नक्षत्र'],
    languagesEn: 'English, Hindi',
    languagesHi: 'अंग्रेज़ी, हिंदी',
    experienceYears: 11,
    rating: '4.9',
    consultationsCount: '4,900+',
    ratePerMinInr: RATE_PER_MIN_INR,
    isAvailable: true,
    bioEn:
      'Guides students and professionals on 4th/5th/9th house academic cycles, career pivots, and Nakshatra strengths.',
    bioHi:
      'चतुर्थ, पंचम व नवम भाव के आधार पर उच्च शिक्षा, करियर दिशा और नक्षत्र शक्ति का मार्गदर्शन।',
  },
];

export function buildWhatsAppRechargeUrl(params: {
  userName?: string;
  consultantName?: string;
  minutes?: number;
  amountInr?: number;
  sessionId?: string;
  chart?: KundliData | null;
  purpose?: 'recharge' | 'live_chat';
}): string {
  const mins = params.minutes || 10;
  const amount = params.amountInr || mins * RATE_PER_MIN_INR;
  const lines = [
    `Namaste JioAstro!`,
    params.purpose === 'live_chat'
      ? `I would like to connect for a Live Astrologer Consultation:`
      : `I would like to recharge my JioAstro Astrologer Chat Wallet:`,
    `• Name: ${params.userName || params.chart?.input.name || 'Guest User'}`,
    `• Astrologer: ${params.consultantName || 'JioAstro Vedic Astrologer'}`,
    `• Duration: ${mins} minutes (@ ₹${RATE_PER_MIN_INR}/min)`,
    `• Amount: ₹${amount}`,
  ];

  if (params.sessionId) {
    lines.push(`• Booking ID: ${params.sessionId}`);
  }
  if (params.chart) {
    lines.push(
      `• Birth Details: ${params.chart.input.dob} at ${params.chart.input.birthTime}, ${params.chart.input.locationName}`,
      `• Kundli: Lagna ${params.chart.lagnaEn} | Moon ${params.chart.moonRashiEn} | Nakshatra ${params.chart.janmaNakshatraEn}`
    );
  }

  return `https://wa.me/${WHATSAPP_RECHARGE_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}
