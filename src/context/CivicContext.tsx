import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { TRANSLATIONS } from '../data/translations';
import {
  AIExtractedDetails,
  Complaint,
  ComplaintCategory,
  ComplaintPriority,
  ComplaintStatus,
  DuplicateGroup,
  RecentComplaintRef,
  SupportedLanguage,
  TimelineStep,
} from '../types/complaint';
import { api, BackendComplaint, BackendIssueGroup } from '../api/client';

interface NewComplaintInput {
  extracted: AIExtractedDetails;
  originalTranscript: string;
  language: SupportedLanguage;
  inputMode: 'Voice' | 'Text';
  imagePreview?: string;
}

interface CivicContextValue {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: (typeof TRANSLATIONS)['en'];
  complaints: Complaint[];
  recentRefs: RecentComplaintRef[];
  duplicateGroups: DuplicateGroup[];
  officerToken: string | null;
  officerName: string | null;
  authLoading: boolean;
  authError: string | null;
  loginOfficer: (email: string, password: string) => Promise<void>;
  logoutOfficer: () => void;
  refreshAdminData: () => Promise<void>;
  fetchComplaintById: (id: string) => Promise<Complaint | null>;
  registerConfirmedComplaint: (
    conversationId: string,
    input: NewComplaintInput
  ) => Promise<Complaint>;
  updateComplaintStatus: (
    id: string,
    status: ComplaintStatus,
    notes?: string,
    departmentCode?: string,
    resolutionImage?: string
  ) => Promise<void>;
  metrics: {
    total: number;
    pending: number;
    inProgress: number;
    resolved: number;
    communitiesServed: number;
  };
  getComplaintById: (id: string) => Complaint | undefined;
}

const CivicContext = createContext<CivicContextValue | undefined>(undefined);

const CATEGORY_COORDS: Record<ComplaintCategory, { lat: number; lng: number }> = {
  'Road Damage': { lat: 17.414, lng: 78.451 },
  'Streetlight Issue': { lat: 17.419, lng: 78.462 },
  'Garbage Collection': { lat: 17.428, lng: 78.442 },
  'Drainage Problem': { lat: 17.407, lng: 78.485 },
  'Water Leakage': { lat: 17.402, lng: 78.471 },
  'General Civic Issue': { lat: 17.415, lng: 78.458 },
};

const categoryLabels: Record<string, ComplaintCategory> = {
  ROAD_DAMAGE: 'Road Damage',
  STREETLIGHT: 'Streetlight Issue',
  GARBAGE: 'Garbage Collection',
  DRAINAGE: 'Drainage Problem',
  WATER_LEAKAGE: 'Water Leakage',
  OTHER: 'General Civic Issue',
};

const priorityLabels: Record<string, ComplaintPriority> = {
  CRITICAL: 'Critical',
  HIGH: 'High',
  NORMAL: 'Normal',
  LOW: 'Low',
};

const statusLabels: Record<string, ComplaintStatus> = {
  SUBMITTED: 'Submitted',
  ASSIGNED: 'Forwarded',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  CLOSED: 'Resolved',
  REOPENED: 'In Progress',
  DRAFT: 'Submitted',
};

const apiStatusMap: Record<ComplaintStatus, string> = {
  Submitted: 'SUBMITTED',
  'AI Categorized': 'ASSIGNED',
  Forwarded: 'ASSIGNED',
  'In Progress': 'IN_PROGRESS',
  Resolved: 'RESOLVED',
};

function formatDate(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function buildTimeline(record: BackendComplaint, status: ComplaintStatus): TimelineStep[] {
  const stageLabels = [
    'Complaint Submitted',
    'AI Categorized',
    'Forwarded to Department',
    'Work in Progress',
    'Resolved',
  ];

  const currentStage =
    status === 'Resolved'
      ? 4
      : status === 'In Progress'
      ? 3
      : status === 'Forwarded'
      ? 2
      : 0;

  const events = record.timeline ?? [];
  const submittedEvent = events.find((e) => e.status === 'SUBMITTED');
  const assignedEvent = events.find((e) => e.status === 'ASSIGNED');
  const progressEvent = events.find((e) => e.status === 'IN_PROGRESS' || e.status === 'REOPENED');
  const resolvedEvent = events.find((e) => e.status === 'RESOLVED' || e.status === 'CLOSED');

  const descriptions = [
    submittedEvent?.note ?? 'Grievance registered in municipal portal.',
    `Classified under ${categoryLabels[record.category] ?? 'Civic Issue'} (${priorityLabels[record.priority] ?? 'Normal'}).`,
    assignedEvent?.note ?? `Routed to ${record.department.name}.`,
    progressEvent?.note ??
      (currentStage >= 3
        ? 'Municipal field team actively executing repair work.'
        : 'Field team assignment pending.'),
    resolvedEvent?.note ??
      (currentStage >= 4 ? 'Issue resolved and closed.' : 'Pending field resolution verification.'),
  ];

  const timestamps = [
    submittedEvent ? formatDate(submittedEvent.at) : formatDate(record.created_at),
    formatDate(record.created_at),
    assignedEvent
      ? formatDate(assignedEvent.at)
      : currentStage >= 2
      ? formatDate(record.updated_at)
      : 'Pending',
    progressEvent
      ? formatDate(progressEvent.at)
      : currentStage >= 3
      ? formatDate(record.updated_at)
      : 'Pending',
    resolvedEvent
      ? formatDate(resolvedEvent.at)
      : currentStage >= 4
      ? formatDate(record.updated_at)
      : 'Pending',
  ];

  return stageLabels.map((stage, index) => ({
    stage,
    description: descriptions[index],
    timestamp: timestamps[index],
    completed: index <= currentStage,
    current: index === currentStage,
  }));
}

export function fromBackend(record: BackendComplaint, fallback?: NewComplaintInput): Complaint {
  const category = categoryLabels[record.category] ?? 'General Civic Issue';
  const priority = priorityLabels[record.priority] ?? 'Normal';
  const status = statusLabels[record.status] ?? 'Submitted';
  const createdAt = formatDate(record.created_at);
  const updatedAt = formatDate(record.updated_at);
  const langCode: SupportedLanguage =
    record.language === 'te' || record.language === 'hi' ? record.language : 'en';

  return {
    id: record.id,
    category,
    description: record.description,
    originalTranscript: record.original_statement,
    language: langCode,
    location: record.location.text ?? 'Location pending',
    ward: record.location.text ?? 'Municipal Zone',
    coordinates: {
      lat: record.location.latitude ?? CATEGORY_COORDS[category].lat,
      lng: record.location.longitude ?? CATEGORY_COORDS[category].lng,
    },
    duration: record.duration ?? 'Not specified',
    department: record.department.name,
    departmentCode: record.department.code,
    priority,
    status,
    submittedAt: createdAt,
    updatedAt,
    citizenName: 'Citizen Reporter',
    inputMode: fallback?.inputMode ?? 'Text',
    imagePreview: fallback?.imagePreview,
    resolutionNotes: record.resolution_note ?? undefined,
    resolutionImage: record.resolution_evidence_url ?? undefined,
    duplicateGroupId: record.issue_group_id ?? undefined,
    timeline: buildTimeline(record, status),
    aiExtracted: {
      category,
      summary: record.description,
      location: record.location.text ?? 'Location pending',
      duration: record.duration ?? 'Not specified',
      department: record.department.name,
      departmentCode: record.department.code,
      priority,
      confidence: 96,
      detectedLanguage:
        langCode === 'te' ? 'Telugu (తెలుగు)' : langCode === 'hi' ? 'Hindi (हिन्दी)' : 'English',
    },
  };
}

function fromBackendGroup(g: BackendIssueGroup): DuplicateGroup {
  return {
    groupId: g.id,
    title: g.title,
    category: categoryLabels[g.category] ?? 'General Civic Issue',
    location: g.location,
    coordinates: { lat: g.latitude, lng: g.longitude },
    complaintIds: g.complaint_ids,
    complaintCount: g.complaint_count,
  };
}

const TOKEN_STORAGE_KEY = 'civicsaathi_officer_token';
const NAME_STORAGE_KEY = 'civicsaathi_officer_name';

export const CivicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<SupportedLanguage>('en');
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [recentRefs, setRecentRefs] = useState<RecentComplaintRef[]>([]);
  const [duplicateGroups, setDuplicateGroups] = useState<DuplicateGroup[]>([]);
  const [publicStats, setPublicStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    communitiesServed: 0,
  });

  const [officerToken, setOfficerToken] = useState<string | null>(() =>
    sessionStorage.getItem(TOKEN_STORAGE_KEY)
  );
  const [officerName, setOfficerName] = useState<string | null>(() =>
    sessionStorage.getItem(NAME_STORAGE_KEY)
  );
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadPublicBootstrap = useCallback(async () => {
    try {
      const [stats, recent] = await Promise.all([api.publicStats(), api.recentComplaints(6)]);
      setPublicStats({
        total: stats.total,
        pending: stats.pending,
        inProgress: stats.in_progress,
        resolved: stats.resolved,
        communitiesServed: stats.communities_served,
      });
      setRecentRefs(recent.items);
    } catch {
      // Backend unavailable; state remains clean empty without fallback fake rows.
    }
  }, []);

  const refreshAdminData = useCallback(async () => {
    if (!officerToken) return;
    try {
      const [complaintsRes, groupsRes] = await Promise.all([
        api.complaints(officerToken),
        api.issueGroups(officerToken),
      ]);
      setComplaints(complaintsRes.items.map((item) => fromBackend(item)));
      setDuplicateGroups(groupsRes.items.map(fromBackendGroup));
    } catch {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      sessionStorage.removeItem(NAME_STORAGE_KEY);
      setOfficerToken(null);
      setOfficerName(null);
    }
  }, [officerToken]);

  useEffect(() => {
    loadPublicBootstrap();
  }, [loadPublicBootstrap]);

  useEffect(() => {
    if (officerToken) {
      refreshAdminData();
    }
  }, [officerToken, refreshAdminData]);

  const loginOfficer = async (email: string, password: string) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await api.loginOfficer(email, password);
      sessionStorage.setItem(TOKEN_STORAGE_KEY, res.access_token);
      sessionStorage.setItem(NAME_STORAGE_KEY, res.user.name);
      setOfficerToken(res.access_token);
      setOfficerName(res.user.name);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in.';
      setAuthError(msg);
      throw err;
    } finally {
      setAuthLoading(false);
    }
  };

  const logoutOfficer = () => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(NAME_STORAGE_KEY);
    setOfficerToken(null);
    setOfficerName(null);
    setComplaints([]);
    setDuplicateGroups([]);
  };

  const fetchComplaintById = useCallback(async (id: string): Promise<Complaint | null> => {
    const clean = id.trim();
    if (!clean) return null;
    try {
      const record = await api.getComplaint(clean);
      const mapped = fromBackend(record);
      setComplaints((prev) => {
        const exists = prev.some((c) => c.id.toLowerCase() === mapped.id.toLowerCase());
        return exists
          ? prev.map((c) => (c.id.toLowerCase() === mapped.id.toLowerCase() ? mapped : c))
          : [mapped, ...prev];
      });
      return mapped;
    } catch {
      return null;
    }
  }, []);

  const registerConfirmedComplaint = async (
    conversationId: string,
    input: NewComplaintInput
  ): Promise<Complaint> => {
    const response = await api.confirm(conversationId);
    const complaint = fromBackend(response.complaint, input);
    setComplaints((prev) => [complaint, ...prev.filter((item) => item.id !== complaint.id)]);
    loadPublicBootstrap();
    return complaint;
  };

  const updateComplaintStatus = async (
    id: string,
    status: ComplaintStatus,
    notes?: string,
    departmentCode?: string,
    resolutionImage?: string
  ) => {
    if (!officerToken) return;
    const updated =
      status === 'Resolved'
        ? await api.resolve(
            id,
            officerToken,
            notes?.trim() || 'Issue verified and resolved by municipal field team.',
            resolutionImage
          )
        : await api.updateStatus(
            id,
            officerToken,
            apiStatusMap[status],
            notes?.trim() || `Status updated to ${status}.`,
            departmentCode
          );
    const mapped = fromBackend(updated);
    setComplaints((prev) => prev.map((item) => (item.id === id ? mapped : item)));
    loadPublicBootstrap();
  };

  const metrics = useMemo(() => {
    if (complaints.length > 0 && officerToken) {
      return {
        total: complaints.length,
        pending: complaints.filter((c) =>
          ['Submitted', 'AI Categorized', 'Forwarded'].includes(c.status)
        ).length,
        inProgress: complaints.filter((c) => c.status === 'In Progress').length,
        resolved: complaints.filter((c) => c.status === 'Resolved').length,
        communitiesServed: Math.max(1, new Set(complaints.map((c) => c.location)).size),
      };
    }
    return publicStats;
  }, [complaints, officerToken, publicStats]);

  const getComplaintById = useCallback(
    (id: string) => complaints.find((c) => c.id.toLowerCase() === id.trim().toLowerCase()),
    [complaints]
  );

  const value: CivicContextValue = {
    language,
    setLanguage,
    t: TRANSLATIONS[language],
    complaints,
    recentRefs,
    duplicateGroups,
    officerToken,
    officerName,
    authLoading,
    authError,
    loginOfficer,
    logoutOfficer,
    refreshAdminData,
    fetchComplaintById,
    registerConfirmedComplaint,
    updateComplaintStatus,
    metrics,
    getComplaintById,
  };

  return <CivicContext.Provider value={value}>{children}</CivicContext.Provider>;
};

export function useCivic() {
  const ctx = useContext(CivicContext);
  if (!ctx) {
    throw new Error('useCivic must be used within CivicProvider');
  }
  return ctx;
}

export function getPriorityMeta(priority: ComplaintPriority) {
  switch (priority) {
    case 'Critical':
      return {
        bg: 'bg-[#FEE2E2] border-[#FECACA] text-[#B91C1C]',
        dot: 'bg-[#B91C1C]',
        hex: '#B91C1C',
      };
    case 'High':
      return {
        bg: 'bg-[#FEF3C7] border-[#FDE68A] text-[#B45309]',
        dot: 'bg-[#B45309]',
        hex: '#B45309',
      };
    case 'Normal':
      return {
        bg: 'bg-[#F1F5F9] border-[#CBD5E1] text-[#334155]',
        dot: 'bg-[#334155]',
        hex: '#334155',
      };
    case 'Low':
      return {
        bg: 'bg-[#F5F5F4] border-[#E5E2DC] text-[#57534E]',
        dot: 'bg-[#78716C]',
        hex: '#78716C',
      };
  }
}
