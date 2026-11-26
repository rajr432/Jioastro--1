import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { SEOHead } from '../components/SEOHead';
import { DisclaimerBanner } from '../components/DisclaimerBanner';

export const AboutPage: React.FC = () => {
  const { lang } = useLanguage();

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <SEOHead
        title="About JioAstro"
        description="Learn how JioAstro (jioastro.org) unites accurate astronomical ephemeris calculations with classical Jyotish and Gemini AI."
        path="/about"
      />

      <div className="surface-panel rounded-3xl p-6 sm:p-10 space-y-6">
        <h1 className="font-display text-3xl sm:text-4xl font-bold gold-gradient-text">
          {lang === 'hi' ? 'JioAstro के बारे में' : 'About JioAstro'}
        </h1>
        <p className="text-base leading-relaxed text-slate-200">
          {lang === 'hi'
            ? 'JioAstro (jioastro.org) प्राचीन भारतीय वैदिक ज्योतिष और आधुनिक खगोल विज्ञान के बीच एक प्रामाणिक सेतु है। हमारा उद्देश्य है कि हर व्यक्ति बिना किसी भय या अंधविश्वास के अपनी जन्म कुंडली, पंचांग और ग्रह गोचर को स्पष्ट और वैज्ञानिक आधार के साथ समझ सके।'
            : 'JioAstro (jioastro.org) bridges classical Indian Vedic astrology (Jyotish) with modern astronomical ephemeris computation and thoughtful AI guidance. Our mission is to make authentic Sidereal Kundli charts, Panchang timings, and reflective cosmic insights accessible in both English and Hindi.'}
        </p>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 border-t border-amber-400/15 pt-6">
          <div className="space-y-2">
            <h2 className="font-display text-lg font-bold text-amber-200">
              {lang === 'hi' ? 'सटीक खगोलीय गणना' : 'Astronomical Ephemeris First'}
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              {lang === 'hi'
                ? 'हम AI से ग्रहों की स्थिति का अनुमान नहीं लगवाते। सभी लग्न, राशि, नक्षत्र, तिथि और सूर्य-चंद्र उदय समय वास्तविक खगोलीय समीकरणों और लाहिड़ी अयनांश से निकाले जाते हैं।'
                : 'We never ask an LLM to guess planetary coordinates. Every Lagna, Rashi, Nakshatra, Tithi, Sunrise, and Graha degree is computed deterministically via VSOP87 astronomy models and the Lahiri (Chitrapaksha) Ayanamsa.'}
            </p>
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-lg font-bold text-amber-200">
              {lang === 'hi' ? 'नैतिक और सकारात्मक मार्गदर्शन' : 'Ethical, Empowering Guidance'}
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              {lang === 'hi'
                ? 'JioAstro किसी भी प्रकार का भय पैदा करने वाले दावों या महंगे कर्मकांडों से दूर रहता है। हमारा ध्यान आत्म-चिंतन, संतुलन और सकारात्मक जीवन शैली पर केंद्रित है।'
                : 'JioAstro rejects fatalism and fear-based claims. AI interpretations focus on self-reflection, balanced habits, and cultural heritage—always clearly framed for informational and entertainment purposes.'}
            </p>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap gap-3">
          <Link to="/kundli" className="btn-gold">
            {lang === 'hi' ? 'अपनी कुंडली देखें' : 'Calculate Your Kundli'}
          </Link>
          <Link to="/contact" className="btn-royal">
            {lang === 'hi' ? 'संपर्क करें' : 'Contact Team'}
          </Link>
        </div>
      </div>

      <DisclaimerBanner />
    </div>
  );
};
