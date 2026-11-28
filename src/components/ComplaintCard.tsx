import React from 'react';
import { Calendar, MapPin, Mic, FileText, ArrowRight, Building2 } from 'lucide-react';
import { Complaint } from '../types/complaint';
import { StatusBadge } from './StatusBadge';
import { PriorityBadge } from './PriorityBadge';

interface ComplaintCardProps {
  complaint: Complaint;
  onSelect?: (complaint: Complaint) => void;
  actionLabel?: string;
}

export const ComplaintCard: React.FC<ComplaintCardProps> = ({
  complaint,
  onSelect,
  actionLabel = 'View Details',
}) => {
  return (
    <article className="bg-white rounded-2xl border border-[#E5E2DC] p-5 shadow-physical hover:shadow-physical-hover transition-all duration-200 flex flex-col justify-between gap-4">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="tabular-mono text-xs font-bold text-[#334155] bg-[#F1F5F9] border border-[#CBD5E1] px-2.5 py-1 rounded-lg">
              {complaint.id}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#57534E] bg-[#F8F7F4] border border-[#E5E2DC] px-2 py-1 rounded-md">
              {complaint.inputMode === 'Voice' ? (
                <Mic className="w-3.5 h-3.5 text-[#C2410C]" aria-hidden="true" />
              ) : (
                <FileText className="w-3.5 h-3.5 text-[#334155]" aria-hidden="true" />
              )}
              {complaint.inputMode}
            </span>
          </div>
          <StatusBadge status={complaint.status} />
        </div>

        <h3 className="text-base font-bold text-[#1C1917]">{complaint.category}</h3>
        <p className="mt-1.5 text-sm text-[#57534E] line-clamp-2 leading-relaxed">
          {complaint.description}
        </p>

        <div className="mt-4 space-y-1.5 text-xs text-[#57534E]">
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#C2410C] shrink-0" aria-hidden="true" />
            <span className="truncate">{complaint.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Building2 className="w-3.5 h-3.5 text-[#334155] shrink-0" aria-hidden="true" />
            <span className="truncate">{complaint.department}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-[#78716C] shrink-0" aria-hidden="true" />
            <span className="tabular-mono">{complaint.submittedAt}</span>
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-[#E5E2DC] flex items-center justify-between gap-2">
        <PriorityBadge priority={complaint.priority} />
        {onSelect && (
          <button
            type="button"
            onClick={() => onSelect(complaint)}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C2410C] hover:text-[#9A3412] transition-colors"
          >
            <span>{actionLabel}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  );
};
