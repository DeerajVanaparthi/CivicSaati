import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Construction,
  Droplets,
  Globe,
  Lightbulb,
  MapPin,
  Mic,
  Search,
  Sparkles,
  Trash2,
  Users,
  Waves,
  ShieldCheck,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useCivic } from '../context/CivicContext';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Speak',
    description:
      'Describe your civic issue naturally in English, Telugu, or Hindi using voice or text.',
    icon: Mic,
    color: 'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]',
  },
  {
    step: '02',
    title: 'Structure',
    description:
      'CivicSaathi identifies the category, urgency, landmark, and responsible municipal department.',
    icon: Sparkles,
    color: 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]',
  },
  {
    step: '03',
    title: 'Confirm',
    description:
      'Review the structured summary card, add any missing street landmark, and confirm submission.',
    icon: ClipboardCheck,
    color: 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]',
  },
  {
    step: '04',
    title: 'Track',
    description:
      'Receive a permanent Reference ID and follow live departmental resolution stages.',
    icon: CheckCircle2,
    color: 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]',
  },
];

const SUPPORTED_COMPLAINTS = [
  {
    title: 'Road Damage',
    description: 'Potholes, broken pavements, faded speed breakers, and unsafe road shoulders.',
    icon: Construction,
    accent: 'text-[#C2410C] bg-[#FFF7ED] border-[#FED7AA]',
  },
  {
    title: 'Streetlight Issues',
    description: 'Non-working poles, flickering LED fixtures, and dark neighborhood stretches.',
    icon: Lightbulb,
    accent: 'text-[#B45309] bg-[#FEF3C7] border-[#FDE68A]',
  },
  {
    title: 'Garbage Collection',
    description: 'Overflowing community bins, missed pickup vans, and uncollected waste.',
    icon: Trash2,
    accent: 'text-[#15803D] bg-[#DCFCE7] border-[#BBF7D0]',
  },
  {
    title: 'Drainage Problems',
    description: 'Choked stormwater drains, sewage overflow, and cracked manhole covers.',
    icon: Waves,
    accent: 'text-[#334155] bg-[#F1F5F9] border-[#CBD5E1]',
  },
  {
    title: 'Water Leakage',
    description: 'Burst drinking water pipelines, leaking street valves, and supply wastage.',
    icon: Droplets,
    accent: 'text-[#334155] bg-[#F1F5F9] border-[#CBD5E1]',
  },
];

export const LandingPage: React.FC = () => {
  const { t, metrics } = useCivic();

  return (
    <div className="min-h-screen bg-[#F8F7F4]">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#FFF7ED]/70 via-[#F8F7F4] to-white border-b border-[#E5E2DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-7 space-y-6">
              <motion.div
                initial={{ y: 14, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E5E2DC] text-xs sm:text-sm font-semibold text-[#C2410C] shadow-physical"
              >
                <ShieldCheck className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
                <span>{t.hero.badge}</span>
              </motion.div>

              <motion.h1
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.42, delay: 0.08, ease: 'easeOut' }}
                className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-[#1C1917] leading-[1.12]"
              >
                {t.hero.headline}
              </motion.h1>

              <motion.p
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.42, delay: 0.14, ease: 'easeOut' }}
                className="text-lg sm:text-xl text-[#57534E] max-w-2xl leading-relaxed"
              >
                {t.hero.subtext}
              </motion.p>

              {/* CTA Buttons */}
              <motion.div
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.42, delay: 0.2, ease: 'easeOut' }}
                className="flex flex-col sm:flex-row gap-3.5 pt-2"
              >
                <Link
                  to="/report"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-[#C2410C] hover:bg-[#9A3412] text-white text-base font-bold shadow-terracotta hover:-translate-y-0.5 transition-all"
                >
                  <Mic className="w-5 h-5" aria-hidden="true" />
                  <span>{t.hero.primaryCta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>

                <Link
                  to="/track"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-white hover:bg-[#F8F7F4] text-[#1C1917] text-base font-bold border border-[#E5E2DC] shadow-physical transition-all"
                >
                  <Search className="w-5 h-5 text-[#C2410C]" aria-hidden="true" />
                  <span>{t.hero.secondaryCta}</span>
                </Link>
              </motion.div>

              {/* Trust Indicators */}
              <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium text-[#334155]">
                <span className="inline-flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
                  <span>{t.hero.trust1}</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <Mic className="w-4 h-4 text-[#B45309]" aria-hidden="true" />
                  <span>{t.hero.trust2}</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                  <span>{t.hero.trust3}</span>
                </span>
              </div>
            </div>

            {/* Hero Illustration */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md bg-white rounded-3xl border border-[#E5E2DC] p-6 shadow-physical-hover">
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15803D] bg-[#DCFCE7] border border-[#BBF7D0] px-3 py-1 rounded-full">
                    <span className="w-2 h-2 rounded-full bg-[#15803D] animate-pulse" />
                    Voice Intake Active
                  </span>
                  <span className="tabular-mono text-xs font-medium text-[#57534E]">
                    EN • తెలుగు • हिन्दी
                  </span>
                </div>

                <svg
                  viewBox="0 0 400 280"
                  className="w-full h-auto rounded-2xl bg-gradient-to-b from-[#FFF7ED] to-[#F8F7F4] border border-[#E5E2DC]"
                  role="img"
                  aria-label="Illustration of a citizen using a smartphone with CivicSaathi to report a streetlight outage"
                >
                  <circle cx="330" cy="54" r="24" fill="#FEF3C7" />
                  <rect x="24" y="135" width="46" height="95" rx="6" fill="#E7E5E4" />
                  <rect x="78" y="110" width="54" height="120" rx="6" fill="#D6D3D1" />
                  <rect x="285" y="122" width="58" height="108" rx="6" fill="#D6D3D1" />
                  <rect x="348" y="146" width="36" height="84" rx="6" fill="#E7E5E4" />
                  <rect x="0" y="230" width="400" height="50" fill="#292524" />
                  <line
                    x1="20"
                    y1="255"
                    x2="380"
                    y2="255"
                    stroke="#A8A29E"
                    strokeWidth="3"
                    strokeDasharray="16 14"
                  />

                  {/* Streetlight */}
                  <rect x="295" y="88" width="6" height="142" fill="#44403C" />
                  <path d="M298 92 L262 92" stroke="#44403C" strokeWidth="5" strokeLinecap="round" />
                  <circle cx="262" cy="96" r="8" fill="#B45309" opacity="0.9" />
                  <circle cx="262" cy="96" r="15" fill="#F59E0B" opacity="0.22" />

                  {/* Citizen */}
                  <circle cx="115" cy="138" r="18" fill="#1C1917" />
                  <circle cx="115" cy="140" r="15" fill="#FDBA74" />
                  <path d="M88 228 C88 182, 142 182, 142 228 Z" fill="#C2410C" />
                  <path
                    d="M132 184 L165 168"
                    stroke="#FDBA74"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />

                  {/* Smartphone */}
                  <rect
                    x="158"
                    y="92"
                    width="82"
                    height="136"
                    rx="14"
                    fill="#1C1917"
                    stroke="#44403C"
                    strokeWidth="2"
                  />
                  <rect x="164" y="102" width="70" height="114" rx="9" fill="#FFFFFF" />
                  <circle cx="199" cy="144" r="21" fill="#C2410C" />
                  <rect x="195" y="133" width="8" height="15" rx="4" fill="#FFFFFF" />
                  <path
                    d="M190 144 C190 151, 208 151, 208 144"
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                    fill="none"
                    strokeLinecap="round"
                  />
                  <rect x="176" y="176" width="4" height="14" rx="2" fill="#B45309" />
                  <rect x="184" y="171" width="4" height="24" rx="2" fill="#C2410C" />
                  <rect x="192" y="174" width="4" height="18" rx="2" fill="#15803D" />
                  <rect x="200" y="169" width="4" height="28" rx="2" fill="#C2410C" />
                  <rect x="208" y="174" width="4" height="18" rx="2" fill="#B45309" />
                  <rect x="216" y="177" width="4" height="12" rx="2" fill="#C2410C" />

                  {/* Speech bubble */}
                  <rect
                    x="148"
                    y="34"
                    width="132"
                    height="40"
                    rx="12"
                    fill="#FFFFFF"
                    stroke="#FED7AA"
                    strokeWidth="2"
                  />
                  <text x="160" y="52" fontSize="10" fontWeight="700" fill="#1C1917">
                    "Streetlight is out
                  </text>
                  <text x="160" y="65" fontSize="10" fontWeight="600" fill="#C2410C">
                    near Govt. School"
                  </text>
                </svg>

                <div className="mt-4 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DC] p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#57534E]">
                      Department Routing
                    </p>
                    <p className="text-sm font-bold text-[#1C1917]">
                      Streetlight Issue • Electrical
                    </p>
                  </div>
                  <span className="tabular-mono px-2.5 py-1 rounded-full bg-[#DCFCE7] border border-[#BBF7D0] text-[#15803D] text-xs font-bold">
                    ELECTRICAL
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C2410C]">
            Simple 4-Step Process
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#1C1917]">
            How CivicSaathi Works
          </h2>
          <p className="mt-3 text-base text-[#57534E]">
            Built so every resident can register a neighborhood grievance in under a minute without
            complex forms.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-white rounded-2xl border border-[#E5E2DC] p-6 shadow-physical hover:shadow-physical-hover hover:-translate-y-1 transition-all duration-200"
              >
                <div className="flex items-center justify-between mb-5">
                  <div
                    className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${item.color}`}
                  >
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <span className="tabular-mono text-sm font-bold text-[#A8A29E]">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#1C1917]">{item.title}</h3>
                <p className="mt-2 text-sm text-[#57534E] leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Supported Complaints */}
      <section
        id="supported-complaints"
        className="bg-white border-y border-[#E5E2DC] py-16 sm:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-[#C2410C]">
                Civic Infrastructure Coverage
              </span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#1C1917]">
                Supported Complaints
              </h2>
              <p className="mt-3 text-base text-[#57534E]">
                Report any local service disruption below for immediate classification and
                departmental routing.
              </p>
            </div>
            <Link
              to="/report"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#C2410C] hover:text-[#9A3412]"
            >
              <span>Report an issue now</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {SUPPORTED_COMPLAINTS.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.title}
                  to={`/report?category=${encodeURIComponent(cat.title)}`}
                  className="group rounded-2xl bg-[#F8F7F4] hover:bg-white border border-[#E5E2DC] hover:border-[#C2410C] p-5 shadow-physical hover:shadow-physical-hover transition-all flex flex-col justify-between"
                >
                  <div>
                    <div
                      className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-4 ${cat.accent}`}
                    >
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-bold text-[#1C1917] group-hover:text-[#C2410C] transition-colors">
                      {cat.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#57534E] leading-relaxed">{cat.description}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#C2410C]">
                    Report <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live Municipal Ledger Impact Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="rounded-3xl bg-[#1C1917] text-white p-8 sm:p-12 shadow-physical-hover border border-[#292524]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FDBA74]">
                <BarChart3 className="w-4 h-4" aria-hidden="true" />
                <span>Live Municipal Ledger</span>
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold">
                Community Resolution Overview
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl bg-[#292524] border border-[#44403C] px-3.5 py-2 text-xs text-[#E7E5E4]">
              <ShieldCheck className="w-4 h-4 text-[#C2410C] shrink-0" aria-hidden="true" />
              <span>Synchronized directly with the CivicSaathi complaint database.</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="rounded-2xl bg-[#292524] border border-[#44403C] p-6">
              <p className="text-sm font-medium text-[#D6D3D1]">Total Complaints</p>
              <p className="mt-2 tabular-mono text-3xl sm:text-4xl font-extrabold">
                {metrics.total.toLocaleString()}
              </p>
              <p className="mt-2 text-xs text-[#A8A29E]">Registered citizen grievances</p>
            </div>

            <div className="rounded-2xl bg-[#292524] border border-[#44403C] p-6">
              <p className="text-sm font-medium text-[#BBF7D0]">Complaints Resolved</p>
              <p className="mt-2 tabular-mono text-3xl sm:text-4xl font-extrabold text-[#DCFCE7]">
                {metrics.resolved.toLocaleString()}
              </p>
              <p className="mt-2 text-xs text-[#A8A29E]">Verified closures</p>
            </div>

            <div className="rounded-2xl bg-[#292524] border border-[#44403C] p-6">
              <p className="text-sm font-medium text-[#FDE68A]">Active & Pending</p>
              <p className="mt-2 tabular-mono text-3xl sm:text-4xl font-extrabold text-[#FEF3C7]">
                {(metrics.pending + metrics.inProgress).toLocaleString()}
              </p>
              <p className="mt-2 text-xs text-[#A8A29E]">Awaiting or undergoing repair</p>
            </div>

            <div className="rounded-2xl bg-[#292524] border border-[#44403C] p-6">
              <p className="text-sm font-medium text-[#FDBA74]">Locations Covered</p>
              <div className="mt-2 flex items-center gap-2.5">
                <Users className="w-7 h-7 text-[#C2410C]" aria-hidden="true" />
                <p className="tabular-mono text-3xl sm:text-4xl font-extrabold">
                  {metrics.communitiesServed}
                </p>
              </div>
              <p className="mt-2 text-xs text-[#A8A29E]">Active civic zones</p>
            </div>
          </div>

          <div className="mt-10 pt-8 border-t border-[#292524] flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm sm:text-base text-[#D6D3D1]">
              File a civic grievance in seconds or sign in to the municipal officer console.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/report"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-bold transition-colors"
              >
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <span>Citizen Portal</span>
              </Link>
              <Link
                to="/authority"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#292524] hover:bg-[#44403C] text-white text-sm font-bold border border-[#44403C] transition-colors"
              >
                <span>Officer Console</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
