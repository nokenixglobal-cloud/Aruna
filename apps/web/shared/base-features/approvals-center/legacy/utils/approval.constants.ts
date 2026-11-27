// ============================================================
// apps\web\shared\base-features\approvals\utils\approval.constants.ts
// ============================================================

import {
  ApprovalPriority,
  ApprovalStatus,
} from "../types/approval.types";

export const APPROVAL_STATUS_LABEL: Record<
  ApprovalStatus,
  string
> = {
  pending: "Menunggu",
  approved: "Disetujui",
  rejected: "Ditolak",
  cancelled: "Dibatalkan",
};

export const APPROVAL_STATUS_CLASS: Record<
  ApprovalStatus,
  string
> = {
  pending:
    "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",

  approved:
    "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",

  rejected:
    "bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/20",

  cancelled:
    "bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/20",
};

export const APPROVAL_PRIORITY_LABEL: Record<
  ApprovalPriority,
  string
> = {
  low: "Rendah",
  normal: "Normal",
  high: "Tinggi",
  urgent: "Urgent",
};

export const APPROVAL_PRIORITY_CLASS: Record<
  ApprovalPriority,
  string
> = {
  low:
    "bg-slate-500/10 text-slate-600 dark:text-slate-300",

  normal:
    "bg-blue-500/10 text-blue-700 dark:text-blue-300",

  high:
    "bg-orange-500/10 text-orange-700 dark:text-orange-300",

  urgent:
    "bg-red-500/10 text-red-700 dark:text-red-300",
};

export const APPROVAL_ENTITY_LABELS: Record<
  string,
  string
> = {
  tenant_onboarding_request: "Tenant Standar",
  setup_draft_verification: "Verifikasi Company",
  setup_draft: "Aktivasi Company",
  company: "Company",
  company_setup: "Company Setup",
  organizer: "Event Organizer",
  unit: "Unit Usaha",
  employee: "Karyawan",
  employee_request: "Request Karyawan",
  mutation: "Mutasi",
  transaction: "Transaksi",
  supplier: "Supplier",
};

export function getApprovalEntityLabel(
  entityType?: string
) {
  if (!entityType) {
    return "Approval";
  }

  return (
    APPROVAL_ENTITY_LABELS[entityType] ||
    entityType
      .replace(/[_-]/g, " ")
      .replace(/\b\w/g, (char) =>
        char.toUpperCase()
      )
  );
}
