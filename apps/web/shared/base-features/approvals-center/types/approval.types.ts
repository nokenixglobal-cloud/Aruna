// ============================================================
// apps\web\shared\base-features\approvals-center\types\approval.types.ts
// ============================================================

import type {
  ApprovalRequestListItem,
  ApprovalRequestDetail,
  ApprovalRequestStepDetail,
  ApprovalRequestStatus,
  ApprovalStepStatus,
  ApprovalWorkflowMode,
} from "../services/approval-engine.api";

// ============================================================
// RE-EXPORT ENGINE TYPES
// ============================================================

export type {
  ApprovalRequestListItem,
  ApprovalRequestDetail,
  ApprovalRequestStepDetail,
  ApprovalRequestStatus,
  ApprovalStepStatus,
  ApprovalWorkflowMode,
};

// ============================================================
// FILTER
// ============================================================

export type ApprovalFilter =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED"
  | "ALL";

// ============================================================
// STATS
// ============================================================

export interface ApprovalStats {
  pending: number;
  approved: number;
  rejected: number;
  cancelled: number;
  total: number;
}

// ============================================================
// COMPONENT PROPS
// ============================================================

export interface ApprovalPageProps {
  title?: string;
  subtitle?: string;
}

// ============================================================
// DETAIL STATE
// ============================================================

export interface ApprovalDetailState {
  request:
    | ApprovalRequestDetail
    | null;

  loading: boolean;

  error:
    | string
    | null;
}

// ============================================================
// ACTION STATE
// ============================================================

export interface ApprovalActionState {
  processing: boolean;

  error:
    | string
    | null;

  note: string;
}

// ============================================================
// TYPE ALIASES
// ============================================================

export type ApprovalRequest =
  ApprovalRequestListItem;

export type ApprovalStep =
  ApprovalRequestStepDetail;

// ============================================================
// TYPE GUARDS
// ============================================================

export function isApprovalPending(
  status: ApprovalRequestStatus,
): boolean {
  return status === "PENDING";
}

export function isApprovalCompleted(
  status: ApprovalRequestStatus,
): boolean {
  return (
    status === "APPROVED" ||
    status === "REJECTED" ||
    status === "CANCELLED"
  );
}

export function isStepCompleted(
  status: ApprovalStepStatus,
): boolean {
  return (
    status === "APPROVED" ||
    status === "REJECTED" ||
    status === "SKIPPED"
  );
}

// ============================================================
// WORKFLOW HELPERS
// ============================================================

export function getWorkflowLabel(
  mode: ApprovalWorkflowMode,
): string {
  switch (mode) {
    case "SEQ":
      return "Sequential";

    case "PAR":
      return "Parallel";

    default:
      return mode;
  }
}
