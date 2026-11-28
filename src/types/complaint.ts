export type SupportedLanguage = 'en' | 'te' | 'hi';

export type ComplaintCategory =
  | 'Road Damage'
  | 'Streetlight Issue'
  | 'Garbage Collection'
  | 'Drainage Problem'
  | 'Water Leakage'
  | 'General Civic Issue';

export type ComplaintPriority = 'Critical' | 'High' | 'Normal' | 'Low';

export type ComplaintStatus =
  | 'Submitted'
  | 'AI Categorized'
  | 'Forwarded'
  | 'In Progress'
  | 'Resolved';

export interface TimelineStep {
  stage: string;
  description: string;
  timestamp: string;
  completed: boolean;
  current?: boolean;
}

export interface AIExtractedDetails {
  category: ComplaintCategory;
  summary: string;
  location: string;
  duration: string;
  department: string;
  departmentCode: string;
  priority: ComplaintPriority;
  confidence: number;
  detectedLanguage: string;
}

export interface Complaint {
  id: string;
  category: ComplaintCategory;
  description: string;
  originalTranscript: string;
  language: SupportedLanguage;
  location: string;
  ward: string;
  coordinates: { lat: number; lng: number };
  duration: string;
  department: string;
  departmentCode: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  submittedAt: string;
  updatedAt: string;
  citizenName: string;
  inputMode: 'Voice' | 'Text';
  imagePreview?: string;
  resolutionNotes?: string;
  resolutionImage?: string;
  duplicateGroupId?: string;
  timeline: TimelineStep[];
  aiExtracted: AIExtractedDetails;
}

export interface DuplicateGroup {
  groupId: string;
  title: string;
  category: ComplaintCategory;
  location: string;
  coordinates: { lat: number; lng: number };
  complaintIds: string[];
  complaintCount: number;
}

export interface RecentComplaintRef {
  id: string;
  category: string;
  status: string;
  priority: string;
  location: string | null;
}

export const CATEGORY_DEPARTMENT_MAP: Record<ComplaintCategory, string> = {
  'Road Damage': 'Municipal Roads & Engineering',
  'Streetlight Issue': 'Electrical Maintenance',
  'Garbage Collection': 'Sanitation & Solid Waste',
  'Drainage Problem': 'Stormwater & Drainage Dept.',
  'Water Leakage': 'Municipal Water Supply Board',
  'General Civic Issue': 'General Civic Helpdesk',
};

export const DEPARTMENT_CODE_MAP: Record<string, string> = {
  'Municipal Roads & Engineering': 'ROADS',
  'Electrical Maintenance': 'ELECTRICAL',
  'Sanitation & Solid Waste': 'SANITATION',
  'Stormwater & Drainage Dept.': 'DRAINAGE',
  'Municipal Water Supply Board': 'WATER',
  'General Civic Helpdesk': 'CIVIC_HELPDESK',
};
