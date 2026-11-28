import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Wrench,
} from 'lucide-react';
import { useCivic } from '../context/CivicContext';
import { Complaint } from '../types/complaint';
import { AuthorityLayout } from '../components/AuthorityLayout';
import { StatisticsCard } from '../components/StatisticsCard';
import {
  ComplaintsByAreaChart,
  ComplaintsByCategoryChart,
  ComplaintTrendsChart,
  ResolutionStatusChart,
} from '../components/Charts';
import { DataTable } from '../components/DataTable';
import { DuplicateGroupsSection } from '../components/DuplicateGroupsSection';
import { SidePanel } from '../components/ModalAndPanel';
import { ComplaintDetailInspector } from '../components/ComplaintDetailInspector';

export const AuthorityOverviewPage: React.FC = () => {
  const { complaints, metrics } = useCivic();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedComplaint: Complaint | undefined = selectedId
    ? complaints.find((c) => c.id === selectedId)
    : undefined;

  const resolutionRate =
    metrics.total > 0 ? Math.round((metrics.resolved / metrics.total) * 100) : 0;

  return (
    <AuthorityLayout
      title="Authority Overview"
      subtitle="Municipal grievance monitoring, department triage, and cluster coordination"
    >
      <section aria-label="Dashboard Summary Metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatisticsCard
          title="Total Complaints"
          value={metrics.total}
          subtitle="All registered civic cases"
          icon={ClipboardList}
          tone="terracotta"
        />
        <StatisticsCard
          title="Pending"
          value={metrics.pending}
          subtitle="Submitted & forwarded"
          icon={Clock}
          tone="slate"
        />
        <StatisticsCard
          title="In Progress"
          value={metrics.inProgress}
          subtitle="Assigned to field teams"
          icon={Wrench}
          tone="amber"
        />
        <StatisticsCard
          title="Resolved"
          value={metrics.resolved}
          subtitle="Verified closures"
          icon={CheckCircle2}
          tone="sage"
          trendLabel={`${resolutionRate}% resolved`}
        />
      </section>

      <section aria-label="Dashboard Analytics Charts" className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ComplaintsByCategoryChart />
        <ComplaintTrendsChart />
        <ResolutionStatusChart />
        <ComplaintsByAreaChart />
      </section>

      <DuplicateGroupsSection />

      <section aria-label="Recent Civic Complaints" className="space-y-3">
        <div>
          <h2 className="text-lg font-bold text-[#1C1917]">Civic Grievance Register</h2>
          <p className="text-sm text-[#57534E]">
            Click any row to open the inspector panel and update department assignment or status.
          </p>
        </div>
        <DataTable complaints={complaints} onInspect={(c) => setSelectedId(c.id)} />
      </section>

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
