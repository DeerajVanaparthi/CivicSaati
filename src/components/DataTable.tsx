import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, Search, Filter } from 'lucide-react';
import {
  Complaint,
  ComplaintCategory,
  ComplaintPriority,
  ComplaintStatus,
} from '../types/complaint';
import { PriorityBadge } from './PriorityBadge';
import { StatusBadge } from './StatusBadge';

interface DataTableProps {
  complaints: Complaint[];
  onInspect: (complaint: Complaint) => void;
  initialStatusGroup?: 'all' | 'pending' | 'in-progress' | 'resolved';
}

const CATEGORIES: ('All' | ComplaintCategory)[] = [
  'All',
  'Road Damage',
  'Streetlight Issue',
  'Garbage Collection',
  'Drainage Problem',
  'Water Leakage',
  'General Civic Issue',
];

const PRIORITIES: ('All' | ComplaintPriority)[] = ['All', 'Critical', 'High', 'Normal', 'Low'];

const STATUSES: ('All' | ComplaintStatus)[] = [
  'All',
  'Submitted',
  'AI Categorized',
  'Forwarded',
  'In Progress',
  'Resolved',
];

export const DataTable: React.FC<DataTableProps> = ({
  complaints,
  onInspect,
  initialStatusGroup = 'all',
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ComplaintCategory>('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | ComplaintPriority>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | ComplaintStatus>('All');
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const filtered = useMemo(() => {
    return complaints.filter((c) => {
      if (initialStatusGroup === 'pending') {
        if (!['Submitted', 'AI Categorized', 'Forwarded'].includes(c.status)) return false;
      } else if (initialStatusGroup === 'in-progress') {
        if (c.status !== 'In Progress') return false;
      } else if (initialStatusGroup === 'resolved') {
        if (c.status !== 'Resolved') return false;
      }

      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (priorityFilter !== 'All' && c.priority !== priorityFilter) return false;
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          c.id.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.location.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [complaints, initialStatusGroup, categoryFilter, priorityFilter, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="bg-white rounded-2xl border border-[#E5E2DC] shadow-physical overflow-hidden">
      {/* Filters Bar */}
      <div className="p-4 sm:p-5 border-b border-[#E5E2DC] bg-[#F8F7F4] space-y-3">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by Complaint ID, description, or location..."
              aria-label="Search complaints"
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#E5E2DC] rounded-xl focus:border-[#C2410C] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E]">
              <Filter className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Filters:</span>
            </div>

            <select
              aria-label="Filter by Category"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value as 'All' | ComplaintCategory);
                setPage(1);
              }}
              className="px-3 py-2 text-xs sm:text-sm font-medium bg-white border border-[#E5E2DC] rounded-xl"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by Priority"
              value={priorityFilter}
              onChange={(e) => {
                setPriorityFilter(e.target.value as 'All' | ComplaintPriority);
                setPage(1);
              }}
              className="px-3 py-2 text-xs sm:text-sm font-medium bg-white border border-[#E5E2DC] rounded-xl"
            >
              {PRIORITIES.map((pri) => (
                <option key={pri} value={pri}>
                  {pri === 'All' ? 'All Priorities' : pri}
                </option>
              ))}
            </select>

            {initialStatusGroup === 'all' && (
              <select
                aria-label="Filter by Status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as 'All' | ComplaintStatus);
                  setPage(1);
                }}
                className="px-3 py-2 text-xs sm:text-sm font-medium bg-white border border-[#E5E2DC] rounded-xl"
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st === 'All' ? 'All Statuses' : st}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E5E2DC] bg-[#F8F7F4]/60 text-xs font-semibold uppercase tracking-wider text-[#57534E]">
              <th className="py-3.5 px-4">Complaint ID</th>
              <th className="py-3.5 px-4">Category</th>
              <th className="py-3.5 px-4">Description</th>
              <th className="py-3.5 px-4">Location</th>
              <th className="py-3.5 px-4">Priority</th>
              <th className="py-3.5 px-4">Date</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E2DC]/70 text-sm">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-[#57534E]">
                  No complaints match your current search or filter selection.
                </td>
              </tr>
            ) : (
              paginated.map((complaint) => (
                <tr
                  key={complaint.id}
                  onClick={() => onInspect(complaint)}
                  className="hover:bg-[#FFF7ED]/50 cursor-pointer transition-colors"
                >
                  <td className="py-3.5 px-4 tabular-mono text-xs font-bold text-[#334155] whitespace-nowrap">
                    {complaint.id}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-[#1C1917] whitespace-nowrap">
                    {complaint.category}
                  </td>
                  <td className="py-3.5 px-4 text-[#57534E] max-w-xs">
                    <p className="line-clamp-1">{complaint.description}</p>
                  </td>
                  <td className="py-3.5 px-4 text-[#57534E] whitespace-nowrap">
                    {complaint.location}
                  </td>
                  <td className="py-3.5 px-4">
                    <PriorityBadge priority={complaint.priority} />
                  </td>
                  <td className="py-3.5 px-4 tabular-mono text-xs text-[#57534E] whitespace-nowrap">
                    {complaint.submittedAt.split(',')[0]}
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={complaint.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onInspect(complaint);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8F7F4] border border-[#E5E2DC] hover:bg-[#C2410C] hover:border-[#C2410C] hover:text-white text-[#1C1917] text-xs font-semibold transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Review</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="px-4 sm:px-5 py-3.5 border-t border-[#E5E2DC] bg-[#F8F7F4] flex flex-wrap items-center justify-between gap-3 text-xs text-[#57534E]">
        <p>
          Showing <span className="font-semibold text-[#1C1917]">{paginated.length}</span> of{' '}
          <span className="font-semibold text-[#1C1917]">{filtered.length}</span> complaints
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5E2DC] bg-white font-semibold disabled:opacity-40 hover:bg-[#F8F7F4]"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Prev</span>
          </button>
          <span className="tabular-mono font-semibold text-[#1C1917] px-2">
            {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5E2DC] bg-white font-semibold disabled:opacity-40 hover:bg-[#F8F7F4]"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
