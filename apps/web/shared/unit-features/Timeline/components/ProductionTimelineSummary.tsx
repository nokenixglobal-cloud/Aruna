//================================================================================
// apps\web\shared\unit-features\Timeline\components\ProductionTimelineSummary.tsx
//================================================================================

"use client";

import {
  CheckCircle2,
  ClipboardList,
  Clock3,
  Factory,
} from "lucide-react";

import SummaryCard from "@/components/ui/cards/SummaryCard";

type Props = {
  total: number;
  queued: number;
  inProduction: number;
  completed: number;
};

export default function ProductionTimelineSummary({
  total,
  queued,
  inProduction,
  completed,
}: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <SummaryCard
        icon={ClipboardList}
        title="Total Job"
        value={String(total)}
        description="Seluruh item produksi"
        tone="info"
        variant="glass"
      />

      <SummaryCard
        icon={Clock3}
        title="Antrean"
        value={String(queued)}
        description="Menunggu diproses"
        tone="warning"
        variant="glass"
      />

      <SummaryCard
        icon={Factory}
        title="Produksi"
        value={String(inProduction)}
        description="Sedang dikerjakan"
        tone="neutral"
        variant="glass"
      />

      <SummaryCard
        icon={CheckCircle2}
        title="Selesai"
        value={String(completed)}
        description="Produksi telah selesai"
        tone="success"
        variant="glass"
      />
    </div>
  );
}