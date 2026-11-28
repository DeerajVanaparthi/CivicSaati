import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  Calendar,
  Check,
  Copy,
  Loader2,
  MapPin,
  MessageSquareText,
  Search,
  Tag,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCivic } from '../context/CivicContext';
import { Complaint } from '../types/complaint';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import { ComplaintTimeline } from '../components/ComplaintTimeline';

const FALLBACK_REF_IDS = ['CIV-2026-00006', 'CIV-2026-00005', 'CIV-2026-00001'];

export const TrackComplaintPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { recentRefs, fetchComplaintById, getComplaintById } = useCivic();

  const defaultId = id ?? recentRefs[0]?.id ?? FALLBACK_REF_IDS[0];
  const [query, setQuery] = useState(defaultId);
  const [searchedId, setSearchedId] = useState(defaultId);
  const [activeComplaint, setActiveComplaint] = useState<Complaint | null>(() =>
    getComplaintById(defaultId) ?? null
  );
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [copied, setCopied] = useState(false);

  const loadComplaint = async (targetId: string) => {
    const clean = targetId.trim();
    if (!clean) return;
    setLoading(true);
    setNotFound(false);
    const result = await fetchComplaintById(clean);
    if (result) {
      setActiveComplaint(result);
      setNotFound(false);
    } else {
      setActiveComplaint(null);
      setNotFound(true);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (id) {
      setQuery(id);
      setSearchedId(id);
      loadComplaint(id);
    } else if (recentRefs.length > 0 && !activeComplaint && !notFound) {
      const firstId = recentRefs[0].id;
      setQuery(firstId);
      setSearchedId(firstId);
      loadComplaint(firstId);
    }
  }, [id, recentRefs]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim();
    if (!clean) return;
    setSearchedId(clean);
    navigate(`/track/${encodeURIComponent(clean)}`, { replace: true });
    loadComplaint(clean);
  };

  const handleQuickSelect = (refId: string) => {
    setQuery(refId);
    setSearchedId(refId);
    navigate(`/track/${encodeURIComponent(refId)}`, { replace: true });
    loadComplaint(refId);
  };

  const handleCopyId = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted browser contexts
    }
  };

  const chipIds =
    recentRefs.length > 0
      ? recentRefs.map((r) => r.id).slice(0, 5)
      : FALLBACK_REF_IDS;

  const isUrgent =
    activeComplaint?.priority === 'Critical' || activeComplaint?.priority === 'High';

  return (
    <div className="min-h-screen bg-[#F8F7F4] py-10 sm:py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Hero Masked Staggered Reveal */}
        <div className="text-center space-y-3">
          <div className="overflow-hidden">
            <motion.div
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            >
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#C2410C] bg-[#FFF7ED] border border-[#FED7AA] px-3.5 py-1.5 rounded-full">
                Public Grievance Ledger
              </span>
            </motion.div>
          </div>

          <div className="overflow-hidden">
            <motion.h1
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.08, ease: 'easeOut' }}
              className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1C1917]"
            >
              Track Your Complaint
            </motion.h1>
          </div>

          <div className="overflow-hidden">
            <motion.p
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.16, ease: 'easeOut' }}
              className="text-base text-[#57534E] max-w-xl mx-auto"
            >
              Enter your CivicSaathi Reference ID to inspect department assignment, field updates,
              and live stage-by-stage progress.
            </motion.p>
          </div>
        </div>

        {/* Search Card with Subtle Focus Elevation & Terracotta Ring */}
        <motion.div
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.22, ease: 'easeOut' }}
          className="bg-white rounded-3xl border border-[#E5E2DC] p-5 sm:p-6 shadow-physical space-y-4"
        >
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <motion.div
              animate={{
                y: searchFocused ? -2 : 0,
                scale: searchFocused ? 1.005 : 1,
              }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className={`relative flex-1 rounded-2xl border transition-all duration-200 ${
                searchFocused
                  ? 'border-[#C2410C] ring-4 ring-[#C2410C]/15 bg-white shadow-physical-hover'
                  : 'border-[#E5E2DC] bg-[#F8F7F4]'
              }`}
            >
              <Search
                className={`w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${
                  searchFocused ? 'text-[#C2410C]' : 'text-[#78716C]'
                }`}
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter Complaint ID (e.g. CIV-2026-00005)"
                aria-label="Complaint ID"
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-transparent text-base tabular-mono font-semibold text-[#1C1917] placeholder:text-[#78716C] focus:outline-none"
              />
            </motion.div>

            <motion.button
              type="submit"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              className="px-7 py-3.5 rounded-2xl bg-[#1C1917] hover:bg-[#C2410C] text-white text-base font-bold shadow-physical transition-colors"
            >
              Search Record
            </motion.button>
          </form>

          {/* Interactive Reference ID Chips with Spring Physics & layoutId Pill */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-semibold text-[#57534E] mr-1">Recent Records:</span>
            {chipIds.map((refId) => {
              const active = searchedId.toLowerCase() === refId.toLowerCase();
              return (
                <motion.button
                  key={refId}
                  type="button"
                  onClick={() => handleQuickSelect(refId)}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                  className={`relative tabular-mono text-xs font-semibold px-3.5 py-1.5 rounded-xl border transition-colors ${
                    active
                      ? 'text-white border-transparent'
                      : 'bg-[#F8F7F4] text-[#334155] border-[#E5E2DC] hover:border-[#C2410C]/50'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="active-complaint-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-[#C2410C] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{refId}</span>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Complaint Result with Smooth AnimatePresence Crossfade */}
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="bg-white rounded-3xl border border-[#E5E2DC] p-12 text-center shadow-physical space-y-3"
            >
              <Loader2 className="w-8 h-8 text-[#C2410C] animate-spin mx-auto" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#57534E]">
                Retrieving municipal record{' '}
                <span className="tabular-mono text-[#1C1917]">{searchedId}</span>...
              </p>
            </motion.div>
          ) : notFound || !activeComplaint ? (
            <motion.div
              key={`not-found-${searchedId}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="bg-white rounded-3xl border border-[#FDE68A] p-8 text-center shadow-physical space-y-3"
            >
              <AlertCircle className="w-10 h-10 text-[#B45309] mx-auto" aria-hidden="true" />
              <h2 className="text-xl font-bold text-[#1C1917]">
                No complaint record found for{' '}
                <span className="tabular-mono">"{searchedId}"</span>
              </h2>
              <p className="text-sm text-[#57534E] max-w-md mx-auto">
                Verify the Reference ID or select one of the recent records above. Make sure the
                CivicSaathi API service is running.
              </p>
              <div className="pt-2">
                <Link
                  to="/report"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-bold transition-colors"
                >
                  File a New Complaint
                </Link>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={activeComplaint.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              className="space-y-6"
            >
              {/* Complaint Summary Card with Urgency Top Accent Border */}
              <section
                className={`relative overflow-hidden bg-white rounded-3xl border border-[#E5E2DC] border-t-2 ${
                  isUrgent ? 'border-t-[#C2410C]' : 'border-t-[#334155]'
                } p-6 sm:p-8 shadow-physical`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E5E2DC]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
                      <span className="tabular-mono text-sm font-bold text-[#334155] bg-[#F1F5F9] border border-[#CBD5E1] px-3 py-1 rounded-lg">
                        {activeComplaint.id}
                      </span>

                      {/* One-Click Copy ID with Animated Checkmark Morph */}
                      <button
                        type="button"
                        onClick={() => handleCopyId(activeComplaint.id)}
                        aria-label="Copy Complaint ID"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#E5E2DC] bg-[#F8F7F4] hover:border-[#C2410C]/40 text-xs font-semibold text-[#334155] transition-colors"
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          {copied ? (
                            <motion.span
                              key="copied"
                              initial={{ scale: 0.6, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.6, opacity: 0 }}
                              transition={{ duration: 0.16 }}
                              className="inline-flex items-center gap-1 text-[#15803D]"
                            >
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Copied</span>
                            </motion.span>
                          ) : (
                            <motion.span
                              key="copy"
                              initial={{ scale: 0.6, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.6, opacity: 0 }}
                              transition={{ duration: 0.16 }}
                              className="inline-flex items-center gap-1"
                            >
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Copy ID</span>
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </button>

                      <PriorityBadge priority={activeComplaint.priority} />
                    </div>

                    <h2 className="text-2xl font-bold text-[#1C1917]">
                      {activeComplaint.category}
                    </h2>
                  </div>

                  <StatusBadge status={activeComplaint.status} size="md" />
                </div>

                <p className="mt-5 text-base text-[#1C1917] leading-relaxed">
                  {activeComplaint.description}
                </p>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                  <div className="rounded-2xl bg-[#F8F7F4] border border-[#E5E2DC] p-3.5">
                    <p className="text-xs font-semibold text-[#57534E] flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-[#C2410C]" aria-hidden="true" />
                      Category
                    </p>
                    <p className="mt-1 font-bold text-[#1C1917]">{activeComplaint.category}</p>
                  </div>

                  <div className="rounded-2xl bg-[#F8F7F4] border border-[#E5E2DC] p-3.5">
                    <p className="text-xs font-semibold text-[#57534E] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#C2410C]" aria-hidden="true" />
                      Location
                    </p>
                    <p className="mt-1 font-bold text-[#1C1917]">{activeComplaint.location}</p>
                  </div>

                  <div className="rounded-2xl bg-[#F8F7F4] border border-[#E5E2DC] p-3.5">
                    <p className="text-xs font-semibold text-[#57534E] flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#57534E]" aria-hidden="true" />
                      Registered On
                    </p>
                    <p className="mt-1 tabular-mono text-xs sm:text-sm font-semibold text-[#1C1917]">
                      {activeComplaint.submittedAt}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F8F7F4] border border-[#E5E2DC] p-3.5">
                    <p className="text-xs font-semibold text-[#57534E] flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#334155]" aria-hidden="true" />
                      Department
                    </p>
                    <p className="mt-1 font-bold text-[#1C1917]">{activeComplaint.department}</p>
                    <span className="tabular-mono text-[11px] font-semibold text-[#334155]">
                      {activeComplaint.departmentCode}
                    </span>
                  </div>
                </div>

                {activeComplaint.resolutionNotes && (
                  <div className="mt-5 rounded-2xl bg-[#DCFCE7]/50 border border-[#BBF7D0] p-4 flex items-start gap-3">
                    <MessageSquareText
                      className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="text-sm">
                      <p className="font-bold text-[#15803D]">Official Resolution Note</p>
                      <p className="text-[#1C1917] mt-0.5">{activeComplaint.resolutionNotes}</p>
                    </div>
                  </div>
                )}
              </section>

              {/* Scroll-Linked 5-Stage Progress Timeline */}
              <section className="bg-white rounded-3xl border border-[#E5E2DC] p-6 sm:p-8 shadow-physical">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-[#1C1917]">Progress Timeline</h3>
                    <p className="text-xs sm:text-sm text-[#57534E]">
                      Audit-logged municipal stages from intake to closure.
                    </p>
                  </div>
                  <span className="tabular-mono text-xs font-semibold text-[#334155] bg-[#F1F5F9] border border-[#CBD5E1] px-2.5 py-1 rounded-lg">
                    Updated {activeComplaint.updatedAt}
                  </span>
                </div>
                <ComplaintTimeline steps={activeComplaint.timeline} />
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
