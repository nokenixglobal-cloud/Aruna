// ============================================================
// apps\web\shared\base-features\approvals\types\approval.types.ts
// ============================================================

export type ApprovalScope =
  | "system"
  | "company";

export type ApprovalStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled";

export type ApprovalPriority =
  | "low"
  | "normal"
  | "high"
  | "urgent";

// ============================================================
// APPROVAL ITEM
// ============================================================

export interface ApprovalItem {
  id: string;

  // ==========================================================
  // COMPANY CONTEXT
  //
  // Menentukan company yang memiliki / menangani approval.
  //
  // Untuk Premium Onboarding:
  // company_id = System Company ID
  //
  // BUKAN company_id milik user calon tenant.
  // ==========================================================

  company_id?: string | null;

  // ==========================================================
  // ENTITY
  // ==========================================================

  entity_type: string;
  entity_id: string;

  entity_name?: string | null;

  // ==========================================================
  // REQUESTER
  // ==========================================================

  requested_by?: string | null;
  requested_by_name?: string | null;
  requested_by_email?: string | null;

  nama?: string | null;
  email?: string | null;
  no_hp?: string | null;

  // ==========================================================
  // STATUS
  // ==========================================================

  status: ApprovalStatus;

  priority?: ApprovalPriority | null;

  // ==========================================================
  // TIMESTAMP
  // ==========================================================

  created_at: string;
  updated_at?: string | null;

  approved_at?: string | null;
  rejected_at?: string | null;

  // ==========================================================
  // APPROVER
  // ==========================================================

  approved_by?: string | null;
  approved_by_name?: string | null;

  rejection_reason?: string | null;

  // ==========================================================
  // METADATA
  // ==========================================================

  metadata?: Record<string, any> | null;

  current_level?: number | null;
  total_levels?: number | null;
}

// ============================================================
// APPROVAL STATS
// ============================================================

export interface ApprovalStats {
  pending: number;
  approved: number;
  rejected: number;
  total: number;
}

// ============================================================
// APPROVAL FILTERS
// ============================================================

export interface ApprovalFilters {
  search?: string;
  status?: ApprovalStatus | "all";
  entity_type?: string | "all";
}

// ============================================================
// APPROVAL LIST RESPONSE
// ============================================================

export interface ApprovalListResponse {
  data: ApprovalItem[];

  stats?: ApprovalStats;

  total?: number;
}

// ============================================================
// APPROVAL PAGE PROPS
//
// scope masih dipertahankan untuk menentukan konteks halaman
// System atau Company.
//
// Namun scope TIDAK menjadi sumber company_id approval.
// company_id berasal dari data approval/backend.
// ============================================================

export interface ApprovalPageProps {
  scope: ApprovalScope;

  title?: string;
  subtitle?: string;
}

// ============================================================
// APPROVAL ACTION PAYLOAD
// ============================================================

export interface ApprovalActionPayload {
  note?: string;
}

// ============================================================
// APPROVAL DETAIL RESPONSE
// ============================================================

export interface ApprovalDetailResponse {
  approval: ApprovalItem;

  history?: Array<{
    id: string;
    action: string;
    status: ApprovalStatus;
    actor_name?: string | null;
    comment?: string | null;
    created_at: string;
  }>;

  data?: Record<string, any> | null;
}
