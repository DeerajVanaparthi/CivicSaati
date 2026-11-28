const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api/v1';

export type BackendAnalysis = {
  category: string;
  description: string;
  language: string;
  duration: string | null;
  location: { text: string | null; latitude: number | null; longitude: number | null };
  department_code: string;
  department_name: string;
  priority: string;
  missing_fields: string[];
  follow_up_question: string | null;
};

export type BackendTimelineEvent = {
  status: string;
  note: string;
  at: string;
};

export type BackendComplaint = {
  id: string;
  category: string;
  description: string;
  original_statement: string;
  language: string;
  location: { text: string | null; latitude: number | null; longitude: number | null };
  duration: string | null;
  severity?: string;
  department: { code: string; name: string };
  priority: string;
  status: string;
  issue_group_id?: string | null;
  created_at: string;
  updated_at: string;
  resolution_note: string | null;
  resolution_evidence_url: string | null;
  timeline?: BackendTimelineEvent[];
};

export type BackendIssueGroup = {
  id: string;
  category: string;
  title: string;
  location: string;
  complaint_count: number;
  complaint_ids: string[];
  latitude: number;
  longitude: number;
};

export type PublicStatsResponse = {
  total: number;
  pending: number;
  in_progress: number;
  resolved: number;
  communities_served: number;
};

export type RecentComplaintItem = {
  id: string;
  category: string;
  status: string;
  priority: string;
  location: string | null;
};

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers ?? {}) },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detailMessage =
      typeof body.detail === 'string'
        ? body.detail
        : body.detail?.message ?? body.detail?.detail ?? 'The CivicSaathi service could not complete that request.';
    throw new Error(detailMessage);
  }
  return body as T;
}

export const api = {
  publicStats: () => request<PublicStatsResponse>('/public/stats'),
  recentComplaints: (limit = 6) =>
    request<{ items: RecentComplaintItem[] }>(`/complaints/recent?limit=${limit}`),
  getComplaint: (id: string) =>
    request<BackendComplaint>(`/complaints/${encodeURIComponent(id)}`),
  getComplaintTimeline: (id: string) =>
    request<{ complaint_id: string; timeline: BackendTimelineEvent[] }>(
      `/complaints/${encodeURIComponent(id)}/timeline`
    ),
  analyze: (text: string, language: string, location?: string) =>
    request<{ conversation_id: string; analysis: BackendAnalysis }>('/complaints/analyze', {
      method: 'POST',
      body: JSON.stringify({
        text,
        language_hint: language,
        location: { text: location || null },
      }),
    }),
  followUp: (conversationId: string, answer: string) =>
    request<{ conversation_id: string; analysis: BackendAnalysis }>('/complaints/follow-up', {
      method: 'POST',
      body: JSON.stringify({ conversation_id: conversationId, answer }),
    }),
  confirm: (conversationId: string) =>
    request<{ complaint: BackendComplaint }>('/complaints/confirm', {
      method: 'POST',
      body: JSON.stringify({ conversation_id: conversationId, confirmed: true }),
    }),
  loginOfficer: (email: string, password: string) =>
    request<{ access_token: string; user: { id: string; name: string; role: string } }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }
    ),
  complaints: (token: string) =>
    request<{ items: BackendComplaint[] }>('/admin/complaints', {
      headers: { Authorization: `Bearer ${token}` },
    }),
  issueGroups: (token: string) =>
    request<{ items: BackendIssueGroup[] }>('/admin/issue-groups', {
      headers: { Authorization: `Bearer ${token}` },
    }),
  updateStatus: (
    id: string,
    token: string,
    status: string,
    note: string,
    departmentCode?: string
  ) =>
    request<BackendComplaint>(`/admin/complaints/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status, note, department_code: departmentCode }),
    }),
  resolve: (id: string, token: string, note: string, evidenceUrl?: string) =>
    request<BackendComplaint>(`/admin/complaints/${encodeURIComponent(id)}/resolution`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ note, evidence_url: evidenceUrl }),
    }),
};
