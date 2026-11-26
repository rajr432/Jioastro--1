import React from 'react';
import { Info } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export const DisclaimerBanner: React.FC = () => {
  const { t } = useLanguage();
  return (
    <div className="rounded-xl border border-amber-400/20 bg-purple-950/35 px-4 py-3 text-xs leading-relaxed text-slate-300 flex items-start gap-2.5">
      <Info className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
      <p>{t('disclaimerShort')}</p>
    </div>
  );
};
