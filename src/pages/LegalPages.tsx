import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { SEOHead } from '../components/SEOHead';

export const PrivacyPolicyPage: React.FC = () => {
  const { lang } = useLanguage();

  return (
    <div className="mx-auto max-w-4xl surface-panel rounded-3xl p-6 sm:p-10 space-y-5">
      <SEOHead
        title="Privacy Policy"
        description="Read JioAstro's Privacy Policy regarding birth chart data, authentication, and AI conversations on jioastro.org."
        path="/privacy"
      />
      <h1 className="font-display text-3xl font-bold gold-gradient-text">
        {lang === 'hi' ? 'गोपनीयता नीति (Privacy Policy)' : 'Privacy Policy'}
      </h1>
      <p className="text-xs font-mono text-slate-400">Effective · JioAstro (https://jioastro.org)</p>
      <div className="space-y-4 text-sm leading-relaxed text-slate-300">
        <p>
          {lang === 'hi'
            ? 'JioAstro आपकी व्यक्तिगत जन्म तिथि, जन्म समय, स्थान और चैट इतिहास की गोपनीयता का सम्मान करता है।'
            : 'JioAstro respects your privacy. Birth details (name, date, time, and coordinates) are used solely to compute astronomical Kundli charts, compatibility matches, and personalized AI reflections.'}
        </p>
        <p>
          {lang === 'hi'
            ? 'आपका डेटा Firebase Authentication और Cloud Firestore सुरक्षा नियमों के अंतर्गत सुरक्षित रहता है। सभी AI और पेमेंट अनुरोध सुरक्षित सर्वर-साइड API रूट के माध्यम से भेजे जाते हैं।'
            : 'Saved birth charts, chat history, and personalized reports are secured via Firebase Authentication and strict Cloud Firestore Security Rules so only you can access your records. All AI and payment requests pass through secure server-side endpoints without exposing API keys.'}
        </p>
        <p>
          {lang === 'hi'
            ? 'आप अपने डैशबोर्ड से कभी भी अपनी सहेजी गई कुंडलियों को हटा सकते हैं या support@jioastro.org पर संपर्क कर सकते हैं।'
            : 'You may delete saved birth charts directly from your Dashboard at any time or contact support@jioastro.org for data removal requests.'}
        </p>
      </div>
    </div>
  );
};

export const TermsPage: React.FC = () => {
  const { lang } = useLanguage();

  return (
    <div className="mx-auto max-w-4xl surface-panel rounded-3xl p-6 sm:p-10 space-y-5">
      <SEOHead
        title="Terms & Conditions"
        description="Read JioAstro's Terms & Conditions and Informational & Entertainment Disclaimer for jioastro.org."
        path="/terms"
      />
      <h1 className="font-display text-3xl font-bold gold-gradient-text">
        {lang === 'hi' ? 'नियम एवं शर्तें (Terms & Conditions)' : 'Terms & Conditions'}
      </h1>
      <p className="text-xs font-mono text-slate-400">Effective · JioAstro (https://jioastro.org)</p>
      <div className="space-y-4 text-sm leading-relaxed text-slate-300">
        <p className="text-amber-200 font-medium">
          {lang === 'hi'
            ? 'महत्वपूर्ण अस्वीकरण: JioAstro पर उपलब्ध सभी कुंडली, राशिफल, पंचांग, मिलान और AI ज्योतिष सामग्री केवल सूचनात्मक, सांस्कृतिक और मनोरंजन उद्देश्य के लिए है।'
            : 'Important Notice: All Kundli calculations, horoscopes, Panchang timings, compatibility scores, and AI Astrologer insights on JioAstro are provided strictly for informational, cultural, and entertainment purposes.'}
        </p>
        <p>
          {lang === 'hi'
            ? 'हमारी सेवाएं किसी भी प्रकार की चिकित्सीय, कानूनी, मनोवैज्ञानिक या वित्तीय सलाह का विकल्प नहीं हैं। महत्वपूर्ण जीवन निर्णयों के लिए योग्य विशेषज्ञों की सलाह अवश्य लें।'
            : 'JioAstro does not provide medical, legal, psychological, or financial advice, nor does it guarantee future events. Users remain solely responsible for their personal decisions.'}
        </p>
        <p>
          {lang === 'hi'
            ? 'प्लेटफ़ॉर्म का उपयोग करके आप सम्मानजनक और वैध उपयोग के लिए सहमत होते हैं।'
            : 'By using jioastro.org, you agree to use the service lawfully and respectfully.'}
        </p>
      </div>
    </div>
  );
};
