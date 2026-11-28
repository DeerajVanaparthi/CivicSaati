import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  ImagePlus,
  Layers,
  MapPin,
  Mic,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useCivic } from '../context/CivicContext';
import {
  CATEGORY_DEPARTMENT_MAP,
  Complaint,
  ComplaintStatus,
  DEPARTMENT_CODE_MAP,
} from '../types/complaint';
import { PriorityBadge } from './PriorityBadge';
import { StatusBadge } from './StatusBadge';

interface ComplaintDetailInspectorProps {
  complaint: Complaint;
  isSidePanel?: boolean;
  onSelectSimilar?: (complaint: Complaint) => void;
}

const STATUS_OPTIONS: ComplaintStatus[] = [
  'Submitted',
  'Forwarded',
  'In Progress',
  'Resolved',
];

const DEPARTMENTS = Object.values(CATEGORY_DEPARTMENT_MAP);

export const ComplaintDetailInspector: React.FC<ComplaintDetailInspectorProps> = ({
  complaint,
  isSidePanel = false,
  onSelectSimilar,
}) => {
  const { complaints, updateComplaintStatus } = useCivic();

  const [status, setStatus] = useState<ComplaintStatus>(complaint.status);
  const [department, setDepartment] = useState<string>(complaint.department);
  const [notes, setNotes] = useState<string>(complaint.resolutionNotes ?? '');
  const [resolutionImage, setResolutionImage] = useState<string | undefined>(
    complaint.resolutionImage
  );
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    setStatus(complaint.status);
    setDepartment(complaint.department);
    setNotes(complaint.resolutionNotes ?? '');
    setResolutionImage(complaint.resolutionImage);
    setSavedToast(false);
    setSaveError('');
  }, [complaint]);

  const similarComplaints = complaints.filter(
    (c) =>
      c.id !== complaint.id &&
      ((complaint.duplicateGroupId && c.duplicateGroupId === complaint.duplicateGroupId) ||
        (c.category === complaint.category && c.location === complaint.location))
  );

  const handleResolutionUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setResolutionImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError('');
    try {
      const deptCode = DEPARTMENT_CODE_MAP[department] ?? complaint.departmentCode;
      await updateComplaintStatus(complaint.id, status, notes, deptCode, resolutionImage);
      setSavedToast(true);
      window.setTimeout(() => setSavedToast(false), 2600);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save complaint update.');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkResolved = async () => {
    setSaving(true);
    setSaveError('');
    try {
      const finalNotes =
        notes.trim() || 'Issue verified and resolved by municipal field team.';
      const deptCode = DEPARTMENT_CODE_MAP[department] ?? complaint.departmentCode;
      setStatus('Resolved');
      setNotes(finalNotes);
      await updateComplaintStatus(complaint.id, 'Resolved', finalNotes, deptCode, resolutionImage);
      setSavedToast(true);
      window.setTimeout(() => setSavedToast(false), 2600);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to resolve complaint.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Meta Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5E2DC]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="tabular-mono text-sm font-bold text-[#334155] bg-[#F1F5F9] border border-[#CBD5E1] px-3 py-1 rounded-lg">
            {complaint.id}
          </span>
          <PriorityBadge priority={complaint.priority} />
          <StatusBadge status={complaint.status} />
        </div>
        {isSidePanel && (
          <Link
            to={`/authority/complaints/${complaint.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C2410C] hover:text-[#9A3412]"
          >
            <span>Full Page View</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>

      {/* Full Description */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
          Full Complaint Description
        </h4>
        <p className="text-sm sm:text-base font-medium text-[#1C1917] leading-relaxed">
          {complaint.description}
        </p>
      </div>

      {/* Citizen Original Statement */}
      <div className="rounded-2xl bg-[#F8F7F4] border border-[#E5E2DC] p-4">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1C1917]">
            <Mic className="w-3.5 h-3.5 text-[#C2410C]" aria-hidden="true" />
            <span>Citizen's Original Statement</span>
          </span>
          <span className="text-[11px] font-semibold text-[#57534E]">
            {complaint.aiExtracted.detectedLanguage} • {complaint.inputMode}
          </span>
        </div>
        <p className="text-sm text-[#57534E] italic leading-relaxed">
          "{complaint.originalTranscript}"
        </p>
      </div>

      {/* Structured Classification */}
      <div className="rounded-2xl bg-[#FFF7ED]/60 border border-[#FED7AA] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C2410C]">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Structured Case Details</span>
          </span>
          <span className="tabular-mono text-xs font-bold text-[#334155]">
            {complaint.departmentCode}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm">
          <div>
            <span className="text-[#57534E] block">Category</span>
            <span className="font-bold text-[#1C1917]">{complaint.aiExtracted.category}</span>
          </div>
          <div>
            <span className="text-[#57534E] block">Duration</span>
            <span className="font-bold text-[#1C1917]">{complaint.aiExtracted.duration}</span>
          </div>
          <div className="col-span-2">
            <span className="text-[#57534E] block">Location</span>
            <span className="font-bold text-[#1C1917] flex items-center gap-1.5 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-[#C2410C] shrink-0" aria-hidden="true" />
              <span>{complaint.location}</span>
            </span>
          </div>
        </div>
      </div>

      {complaint.imagePreview && (
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#57534E] mb-2">
            Citizen Photo Attachment
          </h4>
          <img
            src={complaint.imagePreview}
            alt="Citizen uploaded evidence"
            className="w-full max-h-48 object-cover rounded-xl border border-[#E5E2DC]"
          />
        </div>
      )}

      {/* Similar Complaints */}
      <div className="rounded-2xl border border-[#E5E2DC] p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#57534E] flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#C2410C]" aria-hidden="true" />
            <span>Related Complaints ({similarComplaints.length})</span>
          </h4>
          {complaint.duplicateGroupId && (
            <span className="tabular-mono text-[11px] font-bold text-[#334155] bg-[#F1F5F9] px-2 py-0.5 rounded">
              {complaint.duplicateGroupId}
            </span>
          )}
        </div>
        {similarComplaints.length === 0 ? (
          <p className="text-xs text-[#57534E]">No nearby related reports found.</p>
        ) : (
          <div className="space-y-2">
            {similarComplaints.map((sim) => (
              <div
                key={sim.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] text-xs"
              >
                <div className="min-w-0">
                  <span className="tabular-mono font-bold text-[#334155]">{sim.id}</span>
                  <p className="text-[#57534E] truncate">{sim.description}</p>
                </div>
                {onSelectSimilar ? (
                  <button
                    type="button"
                    onClick={() => onSelectSimilar(sim)}
                    className="px-2.5 py-1 rounded-lg bg-white border border-[#E5E2DC] font-semibold text-[#1C1917] hover:border-[#C2410C] shrink-0"
                  >
                    View
                  </button>
                ) : (
                  <Link
                    to={`/authority/complaints/${sim.id}`}
                    className="px-2.5 py-1 rounded-lg bg-white border border-[#E5E2DC] font-semibold text-[#1C1917] hover:border-[#C2410C] shrink-0"
                  >
                    Open
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Officer Action Controls */}
      <div className="rounded-2xl border border-[#E5E2DC] bg-[#F8F7F4] p-4 sm:p-5 space-y-4">
        <h4 className="text-sm font-bold text-[#1C1917]">Officer Workflow Controls</h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="officer-department"
              className="block text-xs font-bold text-[#1C1917] mb-1"
            >
              <span className="inline-flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-[#C2410C]" aria-hidden="true" />
                Department Assignment
              </span>
            </label>
            <select
              id="officer-department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#E5E2DC] bg-white text-sm font-medium"
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="officer-status" className="block text-xs font-bold text-[#1C1917] mb-1">
              Update Status
            </label>
            <select
              id="officer-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as ComplaintStatus)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#E5E2DC] bg-white text-sm font-medium"
            >
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="resolution-notes" className="block text-xs font-bold text-[#1C1917] mb-1">
            Official Remarks & Resolution Notes
          </label>
          <textarea
            id="resolution-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Record field inspection findings, crew dispatch details, or resolution notes..."
            className="w-full rounded-xl border border-[#E5E2DC] bg-white p-3 text-sm text-[#1C1917]"
          />
        </div>

        <div>
          <label
            htmlFor="resolution-img-upload"
            className="block text-xs font-bold text-[#1C1917] mb-1.5"
          >
            Resolution Evidence Photo (Optional)
          </label>
          {!resolutionImage ? (
            <label
              htmlFor="resolution-img-upload"
              className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-dashed border-[#D6D3D1] bg-white hover:border-[#C2410C] cursor-pointer text-xs text-[#57534E]"
            >
              <ImagePlus className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
              <span>Attach post-repair photo</span>
              <input
                id="resolution-img-upload"
                type="file"
                accept="image/*"
                onChange={handleResolutionUpload}
                className="sr-only"
              />
            </label>
          ) : (
            <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-[#BBF7D0] bg-[#DCFCE7]/50">
              <div className="flex items-center gap-2.5">
                <img
                  src={resolutionImage}
                  alt="Resolution proof"
                  className="w-10 h-10 rounded-lg object-cover border border-[#E5E2DC]"
                />
                <span className="text-xs font-semibold text-[#15803D]">
                  Resolution photo attached
                </span>
              </div>
              <button
                type="button"
                onClick={() => setResolutionImage(undefined)}
                aria-label="Remove resolution photo"
                className="p-1.5 text-[#57534E] hover:text-[#B91C1C]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {saveError && (
          <div
            role="alert"
            className="rounded-xl bg-[#FEE2E2] border border-[#FECACA] px-3.5 py-2.5 text-xs font-semibold text-[#B91C1C]"
          >
            {saveError}
          </div>
        )}

        {savedToast && (
          <div
            role="status"
            className="rounded-xl bg-[#DCFCE7] border border-[#BBF7D0] px-3.5 py-2.5 text-xs font-semibold text-[#15803D] flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Complaint record updated successfully.</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1C1917] hover:bg-[#C2410C] disabled:opacity-60 text-white text-sm font-bold transition-colors"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>

          {complaint.status !== 'Resolved' && (
            <button
              type="button"
              disabled={saving}
              onClick={handleMarkResolved}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] disabled:opacity-60 text-white text-sm font-bold transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Mark as Resolved</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
