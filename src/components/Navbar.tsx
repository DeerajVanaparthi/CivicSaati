import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCivic } from '../context/CivicContext';
import { SupportedLanguage } from '../types/complaint';

const LANGUAGES: { code: SupportedLanguage; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'hi', label: 'हिन्दी' },
];

export const Navbar: React.FC = () => {
  const { language, setLanguage, t } = useCivic();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionNav = (sectionId: string) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#E5E2DC] shadow-[0_2px_12px_-2px_rgba(28,25,23,0.04)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 sm:h-[72px] items-center justify-between gap-4">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 group focus-visible:rounded-lg"
            aria-label="CivicSaathi Home"
          >
            <div className="w-10 h-10 rounded-xl bg-[#C2410C] flex items-center justify-center text-white shadow-sm group-hover:bg-[#9A3412] transition-colors">
              <MapPin className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-[#1C1917]">
                Civic<span className="text-[#C2410C]">Saathi</span>
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-[#57534E] -mt-1">
                Public Grievance Portal
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
            <Link
              to="/"
              className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                location.pathname === '/'
                  ? 'text-[#C2410C] bg-[#FFF7ED]'
                  : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#F8F7F4]'
              }`}
            >
              {t.nav.home}
            </Link>
            <button
              type="button"
              onClick={() => handleSectionNav('how-it-works')}
              className="px-3.5 py-2 rounded-xl text-sm font-semibold text-[#57534E] hover:text-[#1C1917] hover:bg-[#F8F7F4] transition-colors"
            >
              {t.nav.howItWorks}
            </button>
            <button
              type="button"
              onClick={() => handleSectionNav('supported-complaints')}
              className="px-3.5 py-2 rounded-xl text-sm font-semibold text-[#57534E] hover:text-[#1C1917] hover:bg-[#F8F7F4] transition-colors"
            >
              {t.nav.services}
            </button>
            <Link
              to="/track"
              className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                location.pathname.startsWith('/track')
                  ? 'text-[#C2410C] bg-[#FFF7ED]'
                  : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#F8F7F4]'
              }`}
            >
              {t.nav.track}
            </Link>
            <Link
              to="/authority"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold text-[#334155] hover:text-[#1C1917] hover:bg-[#F1F5F9] transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
              <span>{t.nav.authorityPortal}</span>
            </Link>
          </nav>

          {/* Right Controls: Sliding Pill Language Switcher + CTA */}
          <div className="hidden md:flex items-center gap-3">
            <div
              role="group"
              aria-label="Interface language"
              className="inline-flex items-center p-1 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC]"
            >
              {LANGUAGES.map((lang) => {
                const active = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setLanguage(lang.code)}
                    aria-pressed={active}
                    className={`relative px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      active ? 'text-white' : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-lang-pill"
                        transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-[#1C1917]"
                      />
                    )}
                    <span className="relative z-10">{lang.label}</span>
                  </button>
                );
              })}
            </div>

            <Link
              to="/report"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-bold shadow-sm transition-colors"
            >
              {t.nav.getStarted}
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex lg:hidden items-center gap-2">
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
              className="md:hidden px-2.5 py-1.5 text-xs font-semibold text-[#1C1917] bg-[#F8F7F4] border border-[#E5E2DC] rounded-lg"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="p-2.5 rounded-xl text-[#1C1917] hover:bg-[#F8F7F4] border border-[#E5E2DC]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden overflow-hidden border-t border-[#E5E2DC] bg-white px-4 py-4 space-y-2 shadow-physical"
          >
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="block px-4 py-2.5 rounded-xl text-base font-semibold text-[#1C1917] hover:bg-[#F8F7F4]"
            >
              {t.nav.home}
            </Link>
            <button
              type="button"
              onClick={() => handleSectionNav('how-it-works')}
              className="w-full text-left px-4 py-2.5 rounded-xl text-base font-semibold text-[#1C1917] hover:bg-[#F8F7F4]"
            >
              {t.nav.howItWorks}
            </button>
            <button
              type="button"
              onClick={() => handleSectionNav('supported-complaints')}
              className="w-full text-left px-4 py-2.5 rounded-xl text-base font-semibold text-[#1C1917] hover:bg-[#F8F7F4]"
            >
              {t.nav.services}
            </button>
            <Link
              to="/track"
              onClick={() => setMobileOpen(false)}
              className="block px-4 py-2.5 rounded-xl text-base font-semibold text-[#1C1917] hover:bg-[#F8F7F4]"
            >
              {t.nav.track}
            </Link>
            <Link
              to="/authority"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-base font-semibold text-[#334155] bg-[#F1F5F9]"
            >
              <ShieldCheck className="w-5 h-5 text-[#C2410C]" aria-hidden="true" />
              <span>{t.nav.authorityPortal}</span>
            </Link>
            <div className="pt-2">
              <Link
                to="/report"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center px-5 py-3 rounded-xl bg-[#C2410C] text-white text-base font-bold"
              >
                {t.nav.getStarted}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
