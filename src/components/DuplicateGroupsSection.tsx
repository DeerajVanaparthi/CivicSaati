import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  Info,
  Layers,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { useCivic } from '../context/CivicContext';
import { DuplicateGroup } from '../types/complaint';
import { Modal } from './ModalAndPanel';
import { StatusBadge } from './StatusBadge';
import { PriorityBadge } from './PriorityBadge';

export const DuplicateGroupsSection: React.FC = () => {
  const { duplicateGroups, complaints } = useCivic();
  const [selectedGroup, setSelectedGroup] = useState<DuplicateGroup | null>(null);

  const groupedComplaints = selectedGroup
    ? complaints.filter((c) => selectedGroup.complaintIds.includes(c.id))
    : [];

  return (
    <section className="bg-white rounded-2xl border border-[#E5E2DC] p-5 sm:p-6 shadow-physical">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF7ED] text-[#C2410C] border border-[#FED7AA] text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Related Issue Clustering</span>
          </div>
          <h2 className="text-lg font-bold text-[#1C1917]">
            Clustered Reports Near Same Locations
          </h2>
          <p className="text-sm text-[#57534E] mt-1">
            Similar grievances are grouped for coordinated field dispatch while preserving every
            individual citizen complaint record.
          </p>
        </div>
      </div>

      {duplicateGroups.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E5E2DC] bg-[#F8F7F4] p-6 text-center text-sm text-[#57534E]">
          No duplicate issue clusters detected in the current municipal ledger.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {duplicateGroups.map((group) => (
            <div
              key={group.groupId}
              className="rounded-2xl border border-[#E5E2DC] bg-[#F8F7F4]/80 p-5 hover:border-[#C2410C]/50 transition-colors flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 tabular-mono text-xs font-bold text-[#334155] bg-[#F1F5F9] border border-[#CBD5E1] px-2.5 py-1 rounded-lg">
                    <Layers className="w-3.5 h-3.5 text-[#C2410C]" aria-hidden="true" />
                    <span>{group.groupId}</span>
                  </span>
                  <span className="tabular-mono text-xs font-bold text-[#1C1917] bg-white border border-[#E5E2DC] px-2.5 py-1 rounded-full">
                    {group.complaintCount} Linked Reports
                  </span>
                </div>

                <h3 className="text-base font-bold text-[#1C1917]">{group.title}</h3>

                <div className="mt-4 rounded-xl bg-white border border-[#E5E2DC] p-3 flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-[#FFF7ED] border border-[#FED7AA] flex items-center justify-center shrink-0 text-[#C2410C]">
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#1C1917] truncate">
                      {group.location}
                    </p>
                    <p className="tabular-mono text-[11px] text-[#57534E]">
                      {group.coordinates.lat}, {group.coordinates.lng}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {group.complaintIds.map((cid) => (
                    <span
                      key={cid}
                      className="tabular-mono text-xs font-semibold text-[#334155] bg-white border border-[#E5E2DC] px-2 py-0.5 rounded-md"
                    >
                      {cid}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#E5E2DC] flex items-center justify-between">
                <span className="text-xs font-medium text-[#57534E]">{group.category}</span>
                <button
                  type="button"
                  onClick={() => setSelectedGroup(group)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1C1917] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <span>View Group</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={selectedGroup !== null}
        onClose={() => setSelectedGroup(null)}
        title={selectedGroup ? `${selectedGroup.groupId} — Grouped Complaints` : ''}
        subtitle={selectedGroup?.title}
      >
        {selectedGroup && (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#FFF7ED] border border-[#FED7AA] p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-[#1C1917]">
              <Info className="w-4 h-4 text-[#C2410C] shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                All {groupedComplaints.length} citizen complaints in this cluster remain
                individually tracked and auditable.
              </p>
            </div>

            <div className="space-y-3">
              {groupedComplaints.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-[#E5E2DC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="tabular-mono text-xs font-bold text-[#334155] bg-[#F1F5F9] px-2 py-0.5 rounded">
                        {c.id}
                      </span>
                      <StatusBadge status={c.status} />
                      <PriorityBadge priority={c.priority} />
                    </div>
                    <p className="text-sm font-semibold text-[#1C1917]">{c.description}</p>
                    <p className="text-xs text-[#57534E] mt-1">{c.location}</p>
                  </div>

                  <Link
                    to={`/authority/complaints/${c.id}`}
                    onClick={() => setSelectedGroup(null)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#F8F7F4] border border-[#E5E2DC] hover:bg-[#C2410C] hover:text-white text-xs font-semibold text-[#1C1917] shrink-0 transition-colors"
                  >
                    <span>Open Case</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
};
