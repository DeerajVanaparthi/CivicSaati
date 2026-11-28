import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCivic } from '../context/CivicContext';
import { Complaint } from '../types/complaint';
import { AuthorityLayout } from '../components/AuthorityLayout';
import { DataTable } from '../components/DataTable';
import { DuplicateGroupsSection } from '../components/DuplicateGroupsSection';
import { SidePanel } from '../components/ModalAndPanel';
import { ComplaintDetailInspector } from '../components/ComplaintDetailInspector';

export const ComplaintManagementPage: React.FC = () => {
  const { complaints } = useCivic();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const statusParam = searchParams.get('status');
  const activeGroup: 'all' | 'pending' | 'in-progress' | 'resolved' =
    statusParam === 'pending' || statusParam === 'in-progress' || statusParam === 'resolved'
      ? statusParam
      : 'all';

  const titleMap = {
    all: 'All Complaints',
    pending: 'Pending Complaints',
    'in-progress': 'In Progress Complaints',
    resolved: 'Resolved Complaints',
  };

  const selectedComplaint: Complaint | undefined = selectedId
    ? complaints.find((c) => c.id === selectedId)
    : undefined;

  return (
    <AuthorityLayout
      title={titleMap[activeGroup]}
      subtitle="Filter, inspect, assign departments, and resolve citizen reports"
    >
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: 'all', label: 'All Complaints' },
            { key: 'pending', label: 'Pending' },
            { key: 'in-progress', label: 'In Progress' },
            { key: 'resolved', label: 'Resolved' },
          ] as const
        ).map((tab) => {
          const active = activeGroup === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() =>
                tab.key === 'all'
                  ? setSearchParams({})
                  : setSearchParams({ status: tab.key })
              }
              className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
                active
                  ? 'bg-[#C2410C] text-white border-[#C2410C] shadow-sm'
                  : 'bg-white text-[#1C1917] border-[#E5E2DC] hover:border-[#C2410C]/50'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <DataTable
        complaints={complaints}
        initialStatusGroup={activeGroup}
        onInspect={(c) => setSelectedId(c.id)}
      />

      <DuplicateGroupsSection />

      <SidePanel
        isOpen={Boolean(selectedComplaint)}
        onClose={() => setSelectedId(null)}
        title={selectedComplaint ? `Complaint ${selectedComplaint.id}` : ''}
        subtitle={
          selectedComplaint ? `${selectedComplaint.category} • ${selectedComplaint.location}` : ''
        }
      >
        {selectedComplaint && (
          <ComplaintDetailInspector
            complaint={selectedComplaint}
            isSidePanel
            onSelectSimilar={(sim) => setSelectedId(sim.id)}
          />
        )}
      </SidePanel>
    </AuthorityLayout>
  );
};
