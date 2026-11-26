import React, { useState } from 'react';
import { CheckCircle2, Mail, MessageCircle, Send } from 'lucide-react';
import { submitContactMessage } from '../lib/storage';
import {
  WHATSAPP_DISPLAY_NUMBER,
  buildWhatsAppRechargeUrl,
} from '../lib/astrology/astrologers';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { SEOHead } from '../components/SEOHead';

export const ContactPage: React.FC = () => {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setError(lang === 'hi' ? 'कृपया सभी फ़ील्ड भरें।' : 'Please complete all fields.');
      return;
    }
    setError('');
    try {
      await submitContactMessage(
        {
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
        },
        user?.id
      );
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message right now.');
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <SEOHead
        title="Contact Us"
        description="Reach out to the JioAstro team at jioastro.org for feedback, WhatsApp astrologer wallet recharge (+91 9696823482), or feature inquiries."
        path="/contact"
      />

      <div className="surface-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-amber-200">
            {lang === 'hi' ? 'त्वरित WhatsApp रिचार्ज और सहायता' : 'Instant WhatsApp Recharge & Desk'}
          </h2>
          <p className="text-xs text-slate-300 mt-0.5 tabular-nums">
            {lang === 'hi'
              ? `ज्योतिषी चैट वॉलेट रिचार्ज (₹101/मिनट) के लिए सीधे WhatsApp करें: ${WHATSAPP_DISPLAY_NUMBER}`
              : `Recharge your ₹101/min astrologer wallet or request live consultation support on ${WHATSAPP_DISPLAY_NUMBER}.`}
          </p>
        </div>
        <a
          href={buildWhatsAppRechargeUrl({ minutes: 10, purpose: 'recharge' })}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-950/60 px-4 py-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/70 transition whitespace-nowrap shrink-0"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp {WHATSAPP_DISPLAY_NUMBER}
        </a>
      </div>

      <div className="surface-panel rounded-3xl p-6 sm:p-10 space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold gold-gradient-text flex items-center gap-2.5">
            <Mail className="h-6 w-6 text-amber-300" />
            {lang === 'hi' ? 'संपर्क करें' : 'Contact JioAstro'}
          </h1>
          <p className="text-sm text-slate-300 mt-1.5">
            {lang === 'hi'
              ? 'सुझाव, सहायता या साझेदारी के लिए हमें संदेश भेजें · support@jioastro.org'
              : 'Questions, feedback, or partnership inquiries · support@jioastro.org'}
          </p>
        </div>

        {submitted && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {lang === 'hi'
              ? 'आपका संदेश सफलतापूर्वक प्राप्त हुआ है।'
              : 'Thank you! Your message has been recorded.'}
          </div>
        )}

        {error && (
          <div role="alert" className="rounded-xl border border-red-400/40 bg-red-950/50 px-4 py-2.5 text-sm text-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-amber-200">
                {lang === 'hi' ? 'नाम' : 'Name'}
              </label>
              <input
                type="text"
                className="input-cosmic"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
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
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-amber-200">
              {lang === 'hi' ? 'विषय' : 'Subject'}
            </label>
            <input
              type="text"
              className="input-cosmic"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-amber-200">
              {lang === 'hi' ? 'संदेश' : 'Message'}
            </label>
            <textarea
              rows={4}
              className="input-cosmic"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-gold w-full py-3">
            <Send className="h-4 w-4" />
            {lang === 'hi' ? 'संदेश भेजें' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
};
