export type Role = 'admin' | 'reporter';

export type HintStatus = 'pending' | 'in_review' | 'ruckfrage' | 'resolved' | 'rejected';

export type HintCategory =
  | 'corruption'
  | 'fraud'
  | 'harassment'
  | 'safety_violation'
  | 'data_breach'
  | 'other';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  is_anonymous: boolean;
  created_at: string;
}

export interface Hint {
  id: number;
  user_id: number | null;
  title: string;
  company: string | null;
  description: string;
  category: HintCategory;
  status: HintStatus;
  is_anonymous: boolean;
  tracking_code: string;
  incident_date: string | null;
  location: string | null;
  involved_persons: string | null;
  created_at: string;
  updated_at: string;
  attachments?: HintAttachment[];
  comments?: HintComment[];
  statusLogs?: HintStatusLog[];
}

export interface HintAttachment {
  id: number;
  hint_id: number;
  file_name: string;
  file_path: string;
  mime_type: string;
  file_size: number;
  created_at: string;
}

export interface HintComment {
  id: number;
  hint_id: number;
  user_id: number;
  content: string;
  is_internal: boolean;
  created_at: string;
  user?: User;
}

export interface HintStatusLog {
  id: number;
  hint_id: number;
  changed_by: number;
  old_status: HintStatus | null;
  new_status: HintStatus;
  note: string | null;
  created_at: string;
  changedBy?: User;
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}