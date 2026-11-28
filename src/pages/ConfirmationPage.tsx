import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Home,
  MapPin,
  Search,
  Tag,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCivic } from '../context/CivicContext';
import { StatusBadge } from '../components/StatusBadge';
import { Complaint } from '../types/complaint';

export const ConfirmationPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { getComplaintById, fetchComplaintById } = useCivic();
  const [complaint, setComplaint] = useState<Complaint | undefined>(() =>
    id ? getComplaintById(id) : undefined
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (id && !complaint) {
      fetchComplaintById(id).then((res) => {
        if (res) setComplaint(res);
      });
    }
  }, [id, complaint, fetchComplaintById]);

  const displayId = complaint?.id ?? id ?? '';
  const category = complaint?.category ?? 'Civic Service';
  const location = complaint?.location ?? 'Municipal Area';
  const submittedAt = complaint?.submittedAt ?? 'Just now';
  const department = complaint?.department ?? 'Municipal Operations';

  const handleCopy = async () => {
    if (!displayId) return;
    try {
      await navigator.clipboard.writeText(displayId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="min-h-[82vh] bg-[#F8F7F4] py-12 px-4 sm:px-6 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="max-w-xl w-full bg-white rounded-3xl border border-[#E5E2DC] border-t-2 border-t-[#15803D] p-8 sm:p-10 shadow-physical text-center"
      >
        <div className="mx-auto w-20 h-20 rounded-full bg-[#DCFCE7] border-4 border-[#BBF7D0] flex items-center justify-center text-[#15803D] mb-6">
          <CheckCircle2 className="w-10 h-10" aria-hidden="true" />
        </div>

        <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#15803D] bg-[#DCFCE7] px-3 py-1 rounded-full mb-3">
          Registration Confirmed
        </span>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C1917]">
          Your complaint has been registered!
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[#57534E]">
          Save your unique Reference ID below to check official status updates anytime.
        </p>

        {/* Complaint ID Highlight Box */}
        <div className="mt-6 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DC] p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#57534E]">
            Complaint Reference ID
          </p>
          <div className="mt-1.5 flex items-center justify-center gap-3">
            <p className="tabular-mono text-2xl sm:text-3xl font-extrabold text-[#1C1917] tracking-wide">
              {displayId}
            </p>
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy Reference ID"
              className="p-2 rounded-xl bg-white border border-[#E5E2DC] hover:border-[#C2410C] text-[#334155] transition-colors"
            >
              <AnimatePresence mode="wait" initial={false}>
                {copied ? (
                  <motion.span
                    key="done"
                    initial={{ scale: 0.6 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0.6 }}
                    className="text-[#15803D]"
                  >
                    <Check className="w-4 h-4" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="copy"
                    initial={{ scale: 0.6 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0.6 }}
                  >
                    <Copy className="w-4 h-4" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* Summary Details */}
        <div className="mt-6 rounded-2xl border border-[#E5E2DC] bg-[#F8F7F4]/60 p-5 text-left space-y-3.5 text-sm">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#57534E] flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
              Category
            </span>
            <span className="font-bold text-[#1C1917]">{category}</span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-[#57534E] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
              Location
            </span>
            <span className="font-bold text-[#1C1917] text-right">{location}</span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-[#57534E] flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#334155]" aria-hidden="true" />
              Department
            </span>
            <span className="font-semibold text-[#1C1917] text-right">{department}</span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-[#57534E] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
              Registered On
            </span>
            <span className="tabular-mono text-xs font-semibold text-[#1C1917]">{submittedAt}</span>
          </div>

          <div className="pt-2 border-t border-[#E5E2DC] flex items-center justify-between gap-4">
            <span className="text-[#57534E] font-medium">Current Status</span>
            <StatusBadge status={complaint?.status ?? 'Submitted'} size="md" />
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <Link
            to={`/track/${displayId}`}
            className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#1C1917] hover:bg-[#C2410C] text-white text-sm sm:text-base font-bold shadow-physical transition-colors"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>Track Complaint</span>
          </Link>

          <Link
            to="/"
            className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white hover:bg-[#F8F7F4] text-[#1C1917] text-sm sm:text-base font-bold border border-[#E5E2DC] transition-colors"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
};
