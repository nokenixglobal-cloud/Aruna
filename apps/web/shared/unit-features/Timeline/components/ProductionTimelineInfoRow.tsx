//================================================================================
// apps\web\shared\unit-features\Timeline\components\ProductionTimelineInfoRow.tsx
//================================================================================

"use client";

import type { LucideIcon } from "lucide-react";

export default function ProductionTimelineInfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-primary-soft)] text-[var(--primary)]">
        <Icon size={15} />
      </span>
      <div className="min-w-0">
        <p className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">
          {label}
        </p>
        <p className="mt-0.5 truncate text-xs font-medium text-[var(--fg)]">
          {value || "—"}
        </p>
      </div>
    </div>
  );
}
