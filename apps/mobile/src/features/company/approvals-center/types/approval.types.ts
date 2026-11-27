export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

export type ApprovalRequest = {
  id: string;
  company_id: string;
  menu_id: string;
  entity_type: string;
  entity_id: string;
  requested_by?: string | null;
  requested_by_name?: string | null;
  approved_by_name?: string | null;
  approved_at?: string | null;
  entity_name?: string | null;
  status: ApprovalStatus;
  workflow_mode: 'SEQ' | 'PAR';
  current_step?: number | null;
  metadata?: Record<string, unknown> | null;
  total_steps?: number;
  pending_steps?: number;
  approved_steps?: number;
  created_at: string;
  updated_at?: string;
};

export type ApprovalRequestStats = {
  pending: number;
  approved: number;
  rejected: number;
  total: number;
};

export type ApprovalRequestDetail = ApprovalRequest & {
  steps: Array<{
    id: string;
    role_name?: string | null;
    step_order: number;
    status: string;
    note?: string | null;
    acted_at?: string | null;
  }>;
};

export type ApprovalConfig = {
  menu_id: string;
  menu?: { id?: string; parent_id?: string | null; label?: string; key?: string; icon?: string | null; description?: string | null; level?: number | null; order_number?: number | null };
  menu_label?: string;
  menu_scope?: string | null;
  is_company_menu?: boolean;
  is_unit_menu?: boolean;
  is_shared_navigator?: boolean;
  need_approval: boolean;
  support_approval?: boolean;
  configured?: boolean;
  workflow_mode?: 'SEQ' | 'PAR';
  units?: Array<{ unit_uuid: string; unit_name: string; bidang_usaha_id?: string | null; bidang_usaha_nama?: string | null }>;
  company_roles?: ApprovalCompanyRole[];
  workflow_steps?: Array<{ step_order: number; role_id?: string; company_role_id?: string; role?: { id?: string; name?: string }; role_name?: string }>;
};

export type ApprovalCompanyRole = { id: string; name: string; description?: string | null; is_active?: boolean };

export type ApprovalDetailSource = 'inbox' | 'engine';

export type ApprovalDomainField = { label: string; value: unknown };
export type ApprovalDomainSection = { title: string; fields: ApprovalDomainField[] };

export type LegacyApproval = {
  id: string;
  company_id?: string;
  entity_type?: string;
  entity_id?: string;
  requested_by?: string | null;
  requested_by_name?: string | null;
  approved_by_name?: string | null;
  approved_at?: string | null;
  nama?: string | null;
  email?: string | null;
  status?: string;
  created_at?: string;
  updated_at?: string;
  metadata?: Record<string, unknown> | null;
  [key: string]: unknown;
};
