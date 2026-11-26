import React from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StarfieldBackground } from './components/StarfieldBackground';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { KundliPage } from './pages/KundliPage';
import { MatchingPage } from './pages/MatchingPage';
import { PanchangPage } from './pages/PanchangPage';
import { HoroscopePage } from './pages/HoroscopePage';
import { LifeAstrologyPage } from './pages/LifeAstrologyPage';
import { AiAstrologerPage } from './pages/AiAstrologerPage';
import { AstrologersPage } from './pages/AstrologersPage';
import { ReportsPage } from './pages/ReportsPage';
import { ZodiacListPage } from './pages/ZodiacListPage';
import { ZodiacDetailPage } from './pages/ZodiacDetailPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { AdminPage } from './pages/AdminPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPolicyPage, TermsPage } from './pages/LegalPages';

const NotFoundPage: React.FC = () => (
  <div className="mx-auto max-w-lg surface-panel rounded-3xl p-10 text-center space-y-4 my-10">
    <h1 className="font-display text-3xl font-bold gold-gradient-text">404</h1>
    <p className="text-sm text-slate-300">
      The celestial route you requested could not be found on jioastro.org.
    </p>
    <Link to="/" className="btn-gold">
      Return Home
    </Link>
  </div>
);

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter>
            <div className="relative min-h-screen flex flex-col">
              <StarfieldBackground />
              <Navbar />
              <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:py-10">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/kundli" element={<KundliPage />} />
                  <Route path="/matching" element={<MatchingPage />} />
                  <Route path="/panchang" element={<PanchangPage />} />
                  <Route path="/horoscope" element={<HoroscopePage />} />
                  <Route path="/life-astrology" element={<LifeAstrologyPage />} />
                  <Route path="/astrologers" element={<AstrologersPage />} />
                  <Route path="/ai-astrologer" element={<AiAstrologerPage />} />
                  <Route path="/reports" element={<ReportsPage />} />
                  <Route path="/zodiac" element={<ZodiacListPage />} />
                  <Route path="/zodiac/:sign" element={<ZodiacDetailPage />} />
                  <Route path="/auth" element={<AuthPage />} />
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/admin" element={<AdminPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/privacy" element={<PrivacyPolicyPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
