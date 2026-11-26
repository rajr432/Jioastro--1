import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { SEOHead } from '../components/SEOHead';

export const AuthPage: React.FC = () => {
  const { lang } = useLanguage();
  const { signIn, signUp, signInDemo, isSupabaseReady } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res =
        mode === 'login'
          ? await signIn(email, password)
          : await signUp(email, password, fullName);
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
    <div className="mx-auto max-w-md space-y-6 py-4">
      <SEOHead
        title="Sign In or Register"
        description="Sign in to JioAstro to save your birth charts, AI Astrologer conversations, and personalized Vedic reports."
        path="/auth"
      />

      <div className="surface-panel rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-1.5">
          <h1 className="font-display text-2xl font-bold gold-gradient-text">
            {mode === 'login'
              ? lang === 'hi'
                ? 'JioAstro में लॉगिन करें'
                : 'Sign In to JioAstro'
              : lang === 'hi'
                ? 'नया खाता बनाएं'
                : 'Create Your Account'}
          </h1>
          <p className="text-xs text-slate-400">
            {isSupabaseReady
              ? lang === 'hi'
                ? 'Supabase क्लाउड सिंक सक्रिय है'
                : 'Cloud persistence via Supabase Auth'
              : lang === 'hi'
                ? 'डेमो मोड सक्रिय — तुरंत आजमाएं'
                : 'Demo Mode active — sign in or use instant demo access'}
          </p>
        </div>

        <div className="grid grid-cols-2 rounded-xl border border-amber-400/20 bg-slate-950 p-1">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
              mode === 'login' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'
            }`}
          >
            {lang === 'hi' ? 'लॉगिन' : 'Sign In'}
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
              mode === 'register' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'
            }`}
          >
            {lang === 'hi' ? 'पंजीकरण' : 'Register'}
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-400/40 bg-red-950/50 px-4 py-2.5 text-xs text-red-200"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-amber-200">
                {lang === 'hi' ? 'पूरा नाम' : 'Full Name'}
              </label>
              <input
                type="text"
                className="input-cosmic"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-amber-200">
              {lang === 'hi' ? 'ईमेल' : 'Email'}
            </label>
            <input
              type="email"
              className="input-cosmic"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-amber-200">
              {lang === 'hi' ? 'पासवर्ड' : 'Password'}
            </label>
            <input
              type="password"
              className="input-cosmic"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-gold w-full py-3">
            {mode === 'login'
              ? lang === 'hi'
                ? 'लॉगिन करें'
                : 'Sign In'
              : lang === 'hi'
                ? 'खाता बनाएं'
                : 'Create Account'}
          </button>
        </form>

        <div className="border-t border-amber-400/15 pt-4 space-y-2">
          <p className="text-center text-xs text-slate-400">
            {lang === 'hi' ? 'त्वरित डेमो एक्सेस' : 'Instant Demo Access'}
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                signInDemo(false);
                navigate('/dashboard');
              }}
              className="btn-royal !py-2 text-xs"
            >
              {lang === 'hi' ? 'डेमो उपयोगकर्ता' : 'Demo User'}
            </button>
            <button
              type="button"
              onClick={() => {
                signInDemo(true);
                navigate('/admin');
              }}
              className="btn-royal !py-2 text-xs"
            >
              {lang === 'hi' ? 'डेमो एडमिन' : 'Demo Admin'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
