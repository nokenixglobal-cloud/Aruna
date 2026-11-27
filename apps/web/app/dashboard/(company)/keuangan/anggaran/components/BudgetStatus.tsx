//===============================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\components\BudgetStatus.tsx
//===============================================================================

"use client";

import {
  CheckCircle2,
  Clock3,
  LockKeyhole,
  FileEdit,
  History,
} from "lucide-react";

/* =====================================================
   TYPES
===================================================== */

export type BudgetStatusValue =
  | "prepared"
  | "draft"
  | "active"
  | "revised"
  | "closed";

interface BudgetStatusProps {
  status: BudgetStatusValue;
}

/* =====================================================
   CONFIG
===================================================== */

const STATUS_CONFIG: Record<
  BudgetStatusValue,
  {
    label: string;
    className: string;
    icon: React.ElementType;
  }
> = {
  prepared: {
    label: "Prepared",
    className:
      "border-[var(--warning)]/25 bg-[var(--warning)]/10 text-[var(--warning)]",
    icon: Clock3,
  },

  draft: {
    label: "Draft",
    className:
      "border-[var(--warning)]/25 bg-[var(--warning)]/10 text-[var(--warning)]",
    icon: FileEdit,
  },

  active: {
    label: "Aktif",
    className:
      "border-[var(--success)]/25 bg-[var(--success)]/10 text-[var(--success)]",
    icon: CheckCircle2,
  },

  revised: {
    label: "Versi Lama",
    className:
      "border-[var(--text-soft)]/20 bg-[var(--surface-soft)] text-[var(--text-soft)]",
    icon: History,
  },

  closed: {
    label: "Ditutup",
    className:
      "border-[var(--text-soft)]/20 bg-[var(--surface-soft)] text-[var(--text-soft)]",
    icon: LockKeyhole,
  },
};

/* =====================================================
   COMPONENT
===================================================== */

export default function BudgetStatus({
  status,
}: BudgetStatusProps) {
  const config =
    STATUS_CONFIG[status] ??
    STATUS_CONFIG.draft;

  const Icon = config.icon;

  return (
    <span
      className={`
        inline-flex
        items-center
        gap-1.5
        rounded-full
        border
        px-2.5
        py-1
        text-[10px]
        font-semibold
        ${config.className}
      `}
    >
      <Icon size={12} />
      {config.label}
    </span>
  );
}
