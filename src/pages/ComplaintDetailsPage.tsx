import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { useCivic } from '../context/CivicContext';
import { AuthorityLayout } from '../components/AuthorityLayout';
import { ComplaintDetailInspector } from '../components/ComplaintDetailInspector';
import { ComplaintTimeline } from '../components/ComplaintTimeline';
import { Complaint } from '../types/complaint';

export const ComplaintDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { getComplaintById, fetchComplaintById } = useCivic();
  const existing = id ? getComplaintById(id) : undefined;
  const [fetched, setFetched] = useState<Complaint | undefined>(undefined);

  useEffect(() => {
    if (id && !existing) {
      fetchComplaintById(id).then((res) => {
        if (res) setFetched(res);
      });
    }
  }, [id, existing, fetchComplaintById]);

  const complaint = existing ?? fetched;

  return (
    <AuthorityLayout
      title={complaint ? `Case ${complaint.id}` : 'Complaint Not Found'}
      subtitle={complaint ? `${complaint.category} • ${complaint.location}` : undefined}
    >
      <div>
        <Link
          to="/authority/complaints"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#57534E] hover:text-[#C2410C] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Complaint Management</span>
        </Link>
      </div>

      {!complaint ? (
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-10 text-center space-y-3 shadow-physical">
          <AlertCircle className="w-10 h-10 text-[#B45309] mx-auto" aria-hidden="true" />
          <h2 className="text-xl font-bold text-[#1C1917]">
            Complaint ID <span className="tabular-mono">"{id}"</span> not found
          </h2>
          <p className="text-sm text-[#57534E]">
            Select a complaint from the Complaint Management table to inspect its details.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 bg-white rounded-2xl border border-[#E5E2DC] p-6 shadow-physical">
            <ComplaintDetailInspector complaint={complaint} />
          </div>

          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 shadow-physical h-fit">
            <h3 className="text-base font-bold text-[#1C1917] mb-4">Audit & Progress Timeline</h3>
            <ComplaintTimeline steps={complaint.timeline} />
          </div>
        </div>
      )}
    </AuthorityLayout>
  );
};
