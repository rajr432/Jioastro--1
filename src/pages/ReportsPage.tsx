import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, FileText, Loader2 } from 'lucide-react';
import { generateAiReport } from '../lib/api';
import { getSavedCharts, saveReport } from '../lib/storage';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { KundliData } from '../types/astro';
import { SEOHead } from '../components/SEOHead';
import { DisclaimerBanner } from '../components/DisclaimerBanner';

type ReportType = 'life' | 'career' | 'marriage' | 'finance' | 'compatibility';

export const ReportsPage: React.FC = () => {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const [charts, setCharts] = useState<KundliData[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [reportType, setReportType] = useState<ReportType>('life');
  const [reportText, setReportText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getSavedCharts(user?.id).then((list) => {
      setCharts(list);
      if (list.length > 0) setSelectedId(list[0].id || '');
    });
  }, [user?.id]);

  const activeChart = charts.find((c) => c.id === selectedId) || charts[0];

  const reportTypes: Array<{ key: ReportType; en: string; hi: string }> = [
    { key: 'life', en: 'Comprehensive Life Path', hi: 'संपूर्ण जीवन पथ' },
    { key: 'career', en: 'Career & Dharma', hi: 'करियर और कार्यक्षेत्र' },
    { key: 'marriage', en: 'Marriage & Partnership', hi: 'विवाह और साझेदारी' },
    { key: 'finance', en: 'Wealth & Finance', hi: 'धन और समृद्धि' },
    { key: 'compatibility', en: 'Relational Harmony', hi: 'संबंध सामंजस्य' },
  ];

  const handleGenerate = async () => {
    if (!activeChart || loading) return;
    setLoading(true);
    setError('');
    try {
      const res = await generateAiReport({
        reportType,
        language: lang,
        chart: activeChart,
      });
      setReportText(res.report);
      await saveReport(
        {
          chartName: activeChart.input.name,
          reportType,
          language: lang,
          content: res.report,
        },
        user?.id
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate report.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!reportText) return;
    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `JioAstro_${reportType}_${activeChart?.input.name || 'Report'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <SEOHead
        title="AI Personalized Vedic Astrology Reports"
        description="Generate personalized AI Vedic astrology reports for Life Path, Career, Marriage, and Finance grounded in your true Kundli."
        path="/reports"
      />

      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold gold-gradient-text">
          {lang === 'hi' ? 'AI व्यक्तिगत ज्योतिष रिपोर्ट्स' : 'AI Personalized Astrology Reports'}
        </h1>
        <p className="text-sm text-slate-300">
          {lang === 'hi'
            ? 'आपकी सटीक जन्म कुंडली पर आधारित संरचित Gemini AI रिपोर्ट बनाएं, सहेजें और डाउनलोड करें।'
            : 'Generate, save to your Dashboard, and download structured Gemini AI reports computed from your Kundli.'}
        </p>
      </div>

      {charts.length === 0 ? (
        <div className="surface-panel rounded-2xl p-8 text-center space-y-3">
          <p className="text-slate-300">
            {lang === 'hi' ? 'कृपया पहले एक कुंडली बनाएं।' : 'Please generate a Kundli first.'}
          </p>
          <Link to="/kundli" className="btn-gold">
            {lang === 'hi' ? 'कुंडली बनाएं' : 'Generate Kundli'}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-4 surface-panel rounded-2xl p-6 space-y-5">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-amber-200">
                {lang === 'hi' ? 'कुंडली चुनें' : 'Select Birth Chart'}
              </label>
              <select
                className="input-cosmic"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
              >
                {charts.map((c) => (
                  <option key={c.id} value={c.id} className="bg-slate-900">
                    {c.input.name} ({c.lagnaEn.split(' ')[0]})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-amber-200">
                {lang === 'hi' ? 'रिपोर्ट प्रकार' : 'Report Focus'}
              </label>
              <div className="space-y-2">
                {reportTypes.map((rt) => (
                  <button
                    key={rt.key}
                    type="button"
                    onClick={() => setReportType(rt.key)}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-sm transition cursor-pointer ${
                      reportType === rt.key
                        ? 'border-amber-400 bg-purple-900/60 text-amber-200 font-semibold'
                        : 'border-amber-400/15 bg-slate-950/70 text-slate-300 hover:border-amber-400/40'
                    }`}
                  >
                    {lang === 'hi' ? rt.hi : rt.en}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading}
              className="btn-gold w-full py-3"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
              {loading
                ? lang === 'hi'
                  ? 'रिपोर्ट तैयार हो रही है...'
                  : 'Generating Report...'
                : lang === 'hi'
                  ? 'रिपोर्ट तैयार करें'
                  : 'Generate Report'}
            </button>

            {error && (
              <p role="alert" className="text-xs text-red-300">
                {error}
              </p>
            )}
          </div>

          <div className="lg:col-span-8 surface-panel rounded-2xl p-6 min-h-[420px]">
            {reportText ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-400/15 pb-3">
                  <span className="text-xs text-slate-400">
                    {activeChart?.input.name} · {reportType.toUpperCase()} · Gemini AI
                  </span>
                  <button type="button" onClick={handleDownload} className="btn-royal !py-1.5 !px-3.5 text-xs">
                    <Download className="h-3.5 w-3.5" />
                    {lang === 'hi' ? 'डाउनलोड करें' : 'Download TXT'}
                  </button>
                </div>
                <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
                  {reportText}
                </div>
              </div>
            ) : (
              <div className="flex h-full min-h-[360px] flex-col items-center justify-center text-center space-y-2 text-slate-400">
                <FileText className="h-10 w-10 text-amber-300/60" />
                <p className="text-sm max-w-md">
                  {lang === 'hi'
                    ? 'बाईं ओर से कुंडली और विषय चुनकर "रिपोर्ट तैयार करें" दबाएं।'
                    : 'Choose a chart and focus area on the left to generate a personalized Vedic report.'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      <DisclaimerBanner />
    </div>
  );
};
