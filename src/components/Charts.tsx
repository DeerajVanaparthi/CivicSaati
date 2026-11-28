import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { useCivic } from '../context/CivicContext';

const CATEGORY_COLORS = ['#C2410C', '#B45309', '#15803D', '#334155', '#78716C', '#9A3412'];

export const ComplaintsByCategoryChart: React.FC = () => {
  const { complaints } = useCivic();

  const data = useMemo(() => {
    const counts: Record<string, number> = {};
    complaints.forEach((c) => {
      counts[c.category] = (counts[c.category] ?? 0) + 1;
    });
    return Object.entries(counts).map(([category, count], idx) => ({
      category: category.replace(' Issue', '').replace(' Collection', '').replace(' Problem', ''),
      count,
      color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
    }));
  }, [complaints]);

  return (
    <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5 shadow-physical">
      <div className="mb-4">
        <h3 className="text-base font-bold text-[#1C1917]">Complaints by Category</h3>
        <p className="text-xs text-[#57534E]">Live distribution across civic service types</p>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E2DC" vertical={false} />
            <XAxis dataKey="category" tick={{ fontSize: 12, fill: '#57534E' }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#57534E' }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #E5E2DC',
                boxShadow: '0 4px 20px -2px rgba(28,25,23,0.08)',
              }}
            />
            <Bar dataKey="count" name="Complaints" radius={[8, 8, 0, 0]}>
              {data.map((entry) => (
                <Cell key={entry.category} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const ComplaintTrendsChart: React.FC = () => {
  const { complaints } = useCivic();

  const data = useMemo(() => {
    const byDay: Record<string, { day: string; reported: number; resolved: number }> = {};
    complaints.forEach((c) => {
      const label = c.submittedAt.split(',')[0] || 'Today';
      if (!byDay[label]) {
        byDay[label] = { day: label, reported: 0, resolved: 0 };
      }
      byDay[label].reported += 1;
      if (c.status === 'Resolved') byDay[label].resolved += 1;
    });
    return Object.values(byDay);
  }, [complaints]);

  return (
    <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5 shadow-physical">
      <div className="mb-4">
        <h3 className="text-base font-bold text-[#1C1917]">Complaint Intake & Resolution</h3>
        <p className="text-xs text-[#57534E]">Recorded grievances vs. verified closures</p>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E2DC" vertical={false} />
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#57534E' }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#57534E' }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #E5E2DC',
              }}
            />
            <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
            <Line
              type="monotone"
              dataKey="reported"
              name="Reported"
              stroke="#C2410C"
              strokeWidth={3}
              dot={{ r: 4, fill: '#C2410C' }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="resolved"
              name="Resolved"
              stroke="#15803D"
              strokeWidth={3}
              dot={{ r: 4, fill: '#15803D' }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const ResolutionStatusChart: React.FC = () => {
  const { metrics } = useCivic();

  const data = [
    { name: 'Resolved', value: metrics.resolved, color: '#15803D' },
    { name: 'In Progress', value: metrics.inProgress, color: '#B45309' },
    { name: 'Pending', value: metrics.pending, color: '#334155' },
  ].filter((d) => d.value > 0);

  return (
    <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5 shadow-physical">
      <div className="mb-4">
        <h3 className="text-base font-bold text-[#1C1917]">Resolution Status</h3>
        <p className="text-xs text-[#57534E]">Current distribution across workflow stages</p>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="48%"
              innerRadius={56}
              outerRadius={86}
              paddingAngle={4}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #E5E2DC',
              }}
            />
            <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const ComplaintsByAreaChart: React.FC = () => {
  const { complaints } = useCivic();

  const data = useMemo(() => {
    const counts: Record<string, number> = {};
    complaints.forEach((c) => {
      const loc = c.location || 'Unspecified';
      counts[loc] = (counts[loc] ?? 0) + 1;
    });
    return Object.entries(counts)
      .map(([ward, count]) => ({ ward, complaints: count }))
      .slice(0, 6);
  }, [complaints]);

  return (
    <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5 shadow-physical">
      <div className="mb-4">
        <h3 className="text-base font-bold text-[#1C1917]">Complaints by Location</h3>
        <p className="text-xs text-[#57534E]">Reported volume by street or landmark</p>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 16, left: 20, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E2DC" horizontal={false} />
            <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#57534E' }} axisLine={false} tickLine={false} />
            <YAxis
              type="category"
              dataKey="ward"
              width={135}
              tick={{ fontSize: 11, fill: '#1C1917' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #E5E2DC',
              }}
            />
            <Bar dataKey="complaints" name="Reports" fill="#C2410C" radius={[0, 8, 8, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
