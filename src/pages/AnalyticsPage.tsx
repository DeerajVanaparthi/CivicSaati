import React from 'react';
import { CheckCircle2, ClipboardList, Clock, Layers } from 'lucide-react';
import { useCivic } from '../context/CivicContext';
import { AuthorityLayout } from '../components/AuthorityLayout';
import { StatisticsCard } from '../components/StatisticsCard';
import {
  ComplaintsByAreaChart,
  ComplaintsByCategoryChart,
  ComplaintTrendsChart,
  ResolutionStatusChart,
} from '../components/Charts';
import { DuplicateGroupsSection } from '../components/DuplicateGroupsSection';

export const AnalyticsPage: React.FC = () => {
  const { metrics, duplicateGroups } = useCivic();

  const resolutionRate =
    metrics.total > 0 ? `${Math.round((metrics.resolved / metrics.total) * 100)}%` : '0%';

  return (
    <AuthorityLayout
      title="Civic Analytics & Clustering Insights"
      subtitle="Live grievance trends, location distribution, and duplicate issue clustering"
    >
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatisticsCard
          title="Total Grievances"
          value={metrics.total}
          subtitle="Recorded in municipal ledger"
          icon={ClipboardList}
          tone="terracotta"
        />
        <StatisticsCard
          title="In Progress"
          value={metrics.inProgress}
          subtitle="Active field deployments"
          icon={Clock}
          tone="amber"
        />
        <StatisticsCard
          title="Clustered Groups"
          value={duplicateGroups.length}
          subtitle="Multi-citizen location clusters"
          icon={Layers}
          tone="slate"
        />
        <StatisticsCard
          title="Resolved Cases"
          value={metrics.resolved}
          subtitle="Verified closures"
          icon={CheckCircle2}
          tone="sage"
          trendLabel={`${resolutionRate} rate`}
        />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ComplaintsByCategoryChart />
        <ComplaintTrendsChart />
        <ResolutionStatusChart />
        <ComplaintsByAreaChart />
      </section>

      <DuplicateGroupsSection />
    </AuthorityLayout>
  );
};
