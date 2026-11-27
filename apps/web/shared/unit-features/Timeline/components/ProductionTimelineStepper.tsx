//================================================================================
// apps\web\shared\unit-features\Timeline\components\ProductionTimelineStepper.tsx
//================================================================================

"use client";

import {
  CheckCircle2,
  Clock3,
  Factory,
  ShieldCheck,
  Boxes,
} from "lucide-react";

import type { ProductionStatus } from "../types/production-timeline.types";

const steps = [
  { key: "queue", label: "Antrean", icon: Clock3 },
  { key: "process", label: "Produksi", icon: Factory },
  { key: "qc", label: "Quality check", icon: ShieldCheck },
  { key: "packing", label: "Pengemasan", icon: Boxes },
  { key: "done", label: "Selesai", icon: CheckCircle2 },
] as const;

const statusOrder: ProductionStatus[] = [
  "queue",
  "process",
  "qc",
  "packing",
  "done",
];

export function normalizeProductionStatus(status?: string): ProductionStatus {
  const normalized = String(status || "queue").toLowerCase();
  return statusOrder.includes(normalized as ProductionStatus)
    ? (normalized as ProductionStatus)
    : "queue";
}

export function getProductionProgress(status: string) {
  const index = statusOrder.indexOf(normalizeProductionStatus(status));
  return Math.round(((index + 1) / statusOrder.length) * 100);
}

export default function ProductionTimelineStepper({
  status,
  onAdvance,
}: {
  status: string;
  onAdvance?: (status: ProductionStatus) => void;
}) {
  const currentIndex = statusOrder.indexOf(normalizeProductionStatus(status));

  return (
    <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
      {steps.map((step, index) => {
        const Icon = step.icon;
        const complete = index < currentIndex;
        const current = index === currentIndex;
        const canAdvance = Boolean(onAdvance && index === currentIndex + 1);

        return (
          <button
            key={step.key}
            type="button"
            disabled={!canAdvance}
            onClick={(event) => {
              event.stopPropagation();
              if (canAdvance) onAdvance?.(step.key);
            }}
            aria-label={canAdvance ? `Lanjutkan ke ${step.label}` : step.label}
            className={`group flex min-w-0 flex-col items-center gap-1.5 rounded-xl px-1 py-2 text-center transition ${canAdvance ? "cursor-pointer hover:bg-[var(--brand-primary-soft)]" : "cursor-default"}`}
          >
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full border transition sm:h-9 sm:w-9 ${complete ? "border-[var(--success)] bg-[var(--success)] text-white" : current ? "border-[var(--primary)] bg-[var(--brand-primary-soft)] text-[var(--primary)] ring-2 ring-[var(--brand-primary-soft)]" : canAdvance ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)] group-hover:scale-105" : "border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--text-soft)]"}`}
            >
              {complete ? <CheckCircle2 size={16} /> : <Icon size={15} />}
            </span>
            <span className="max-w-full truncate text-[9px] font-semibold text-[var(--text-soft)] sm:text-[10px]">
              {step.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
