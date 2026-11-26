import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Loader2, LogIn, ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { SEOHead } from '../components/SEOHead';

export const AuthPage: React.FC = () => {
  const { lang } = useLanguage();
  const { user, signInWithGoogle, signOut, loading } = useAuth();
  const navigate = useNavigate();

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleGoogleSignIn = async () => {
    setError('');
    setSubmitting(true);
    try {
      const res = await signInWithGoogle();
      if (res.error) {
        setError(res.error);
      } else {
        navigate('/dashboard');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-6 py-6">
      <SEOHead
        title="Sign In with Google"
        description="Sign in to JioAstro via Firebase Google Authentication to save your birth charts, Gemini AI conversations, and personalized Vedic reports."
        path="/auth"
      />

      <div className="surface-panel rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="font-display text-2xl font-bold gold-gradient-text">
            {lang === 'hi' ? 'JioAstro में साइन इन करें' : 'Sign In to JioAstro'}
          </h1>
          <p className="text-xs text-slate-400">
            {lang === 'hi'
              ? 'Firebase Authentication और Cloud Firestore द्वारा सुरक्षित सिंक'
              : 'Secured by Firebase Authentication & Cloud Firestore persistence'}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-400/40 bg-red-950/50 px-4 py-2.5 text-xs text-red-200"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-6 flex items-center justify-center gap-2 text-xs text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin" />
            {lang === 'hi' ? 'सत्र जांचा जा रहा है...' : 'Checking authentication session...'}
          </div>
        ) : user ? (
          <div className="space-y-4">
            <div className="surface-subtle rounded-2xl p-4 space-y-1.5 text-sm">
              <div className="flex items-center gap-2 text-emerald-300 font-semibold text-xs">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {lang === 'hi' ? 'सक्रिय Google खाता' : 'Signed In via Google'}
              </div>
              <p className="font-semibold text-white">{user.fullName}</p>
              <p className="text-xs text-slate-400">{user.email}</p>
            </div>

            <div className="flex flex-col gap-2.5">
              <Link to="/dashboard" className="btn-gold w-full py-3 text-xs">
                {lang === 'hi' ? 'डैशबोर्ड खोलें' : 'Open Dashboard'}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              {user.isAdmin && (
                <Link to="/admin" className="btn-royal w-full py-2.5 text-xs">
                  {lang === 'hi' ? 'एडमिन कंसोल' : 'Admin Console'}
                </Link>
              )}
              <button
                type="button"
                onClick={signOut}
                className="rounded-xl border border-slate-700 py-2.5 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                {lang === 'hi' ? 'साइन आउट' : 'Sign Out'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={submitting}
              className="btn-gold w-full py-3.5 text-sm"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogIn className="h-4 w-4" />
              )}
              {submitting
                ? lang === 'hi'
                  ? 'Google से जुड़ रहा है...'
                  : 'Connecting to Google...'
                : lang === 'hi'
                  ? 'Google से साइन इन करें'
                  : 'Continue with Google'}
            </button>

            <div className="flex items-start gap-2 rounded-xl border border-amber-400/15 bg-slate-950/60 p-3.5 text-[11px] leading-relaxed text-slate-300">
              <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                {lang === 'hi'
                  ? 'आपकी सहेजी गई कुंडलियाँ, AI चैट इतिहास और रिपोर्ट्स केवल आपके सत्यापित Google खाते तक ही सीमित रहती हैं।'
                  : 'Your saved Kundlis, Gemini AI consultation transcripts, and Vedic reports sync strictly to your private verified Google account.'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
