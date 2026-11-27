// ============================================================
// apps\web\shared\base-features\approvals-center\utils\approval.constants.ts
// ==========================================================================

import type {
  ApprovalRequestStatus,
  ApprovalStepStatus,
  ApprovalWorkflowMode,
} from "../types/approval.types";

// ============================================================
// STATUS LABEL
// ============================================================

export const APPROVAL_STATUS_LABEL: Record<
  ApprovalRequestStatus,
  string
> = {
  PENDING: "Menunggu",
  APPROVED: "Disetujui",
  REJECTED: "Ditolak",
  CANCELLED: "Dibatalkan",
};

// ============================================================
// STATUS DOT / ACCENT
// ============================================================

export const APPROVAL_STATUS_ACCENT: Record<
  ApprovalRequestStatus,
  string
> = {
  PENDING: "text-amber-600 dark:text-amber-300",
  APPROVED: "text-emerald-600 dark:text-emerald-300",
  REJECTED: "text-red-600 dark:text-red-300",
  CANCELLED: "text-slate-600 dark:text-slate-300",
};

// ============================================================
// STEP STATUS LABEL
// ============================================================

export const APPROVAL_STEP_STATUS_LABEL: Record<
  ApprovalStepStatus,
  string
> = {
  PENDING: "Menunggu",
  APPROVED: "Disetujui",
  REJECTED: "Ditolak",
  SKIPPED: "Dilewati",
};

// ============================================================
// WORKFLOW LABEL
// ============================================================

export const APPROVAL_WORKFLOW_LABEL: Record<
  ApprovalWorkflowMode,
  string
> = {
  SEQ: "Sequential",
  PAR: "Parallel",
};

// ============================================================
// ENTITY LABELS
// ============================================================

export const APPROVAL_ENTITY_LABELS: Record<
  string,
  string
> = {
  company: "Company",
  company_setup: "Company Setup",
  organizer: "Event Organizer",
  unit: "Unit Usaha",
  employee: "Karyawan",
  employee_request: "Request Karyawan",
  mutation: "Mutasi",
  transaction: "Transaksi",
  supplier: "Supplier",
  invoice: "Invoice",
  payment: "Pembayaran",
  purchase: "Pembelian",
  purchase_order: "Purchase Order",
  expense: "Pengeluaran",
  reimbursement: "Reimbursement",
  payroll: "Payroll",
  leave: "Cuti",
  document: "Dokumen",
  contract: "Kontrak",
};

// ============================================================
// ENTITY LABEL
// ============================================================

export function getApprovalEntityLabel(
  entityType?: string | null,
): string {
  if (!entityType) {
    return "Approval";
  }

  return (
    APPROVAL_ENTITY_LABELS[
      entityType
    ] ??
    entityType
      .replace(/[_-]/g, " ")
      .replace(/\b\w/g, (char) =>
        char.toUpperCase(),
      )
  );
}

// ============================================================
// WORKFLOW LABEL
// ============================================================

export function getApprovalWorkflowLabel(
  mode?: ApprovalWorkflowMode | null,
): string {
  if (!mode) {
    return "-";
  }

  return (
    APPROVAL_WORKFLOW_LABEL[mode] ??
    mode
  );
}

// ============================================================
// STATUS HELPERS
// ============================================================

export function isApprovalPending(
  status?: ApprovalRequestStatus | null,
): boolean {
  return status === "PENDING";
}

export function isApprovalApproved(
  status?: ApprovalRequestStatus | null,
): boolean {
  return status === "APPROVED";
}

export function isApprovalRejected(
  status?: ApprovalRequestStatus | null,
): boolean {
  return status === "REJECTED";
}

export function isApprovalCancelled(
  status?: ApprovalRequestStatus | null,
): boolean {
  return status === "CANCELLED";
}

// ============================================================
// STEP STATUS HELPERS
// ============================================================

export function isStepPending(
  status?: ApprovalStepStatus | null,
): boolean {
  return status === "PENDING";
}

export function isStepApproved(
  status?: ApprovalStepStatus | null,
): boolean {
  return status === "APPROVED";
}

export function isStepRejected(
  status?: ApprovalStepStatus | null,
): boolean {
  return status === "REJECTED";
}

export function isStepSkipped(
  status?: ApprovalStepStatus | null,
): boolean {
  return status === "SKIPPED";
}