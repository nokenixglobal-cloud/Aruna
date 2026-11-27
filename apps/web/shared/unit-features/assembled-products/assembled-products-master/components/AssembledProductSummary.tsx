//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-master\components\AssembledProductSummary.tsx
//===============================================================================

"use client";

import {
  AlertCircle,
  AlertTriangle,
  Layers,
  Wrench,
} from "lucide-react";

import SummaryCard from "@/components/ui/cards/SummaryCard";

import type {
  AssembledProductSummary as AssembledProductSummaryType,
} from "../types/assembledProductsMaster.types";

/* ============================================================
   PROPS
============================================================ */

type AssembledProductSummaryProps = {
  summary: AssembledProductSummaryType;
};

/* ============================================================
   COMPONENT
============================================================ */

export default function AssembledProductSummary({
  summary,
}: AssembledProductSummaryProps) {
  return (
    <div
      className="
        grid
        grid-cols-1
        gap-4
        sm:grid-cols-2
        xl:grid-cols-4
      "
    >
      <SummaryCard
        icon={Layers}
        title="Total Rakitan"
        value={summary.total}
        accent="primary"
        description="Seluruh produk rakitan"
      />

      <SummaryCard
        icon={Wrench}
        title="Produk Aktif"
        value={summary.active}
        tone="success"
        description="Produk yang aktif"
      />

      <SummaryCard
        icon={AlertCircle}
        title="Draft"
        value={summary.draft}
        tone="warning"
        description="Belum memiliki komponen"
      />

      <SummaryCard
        icon={AlertTriangle}
        title="Nonaktif"
        value={summary.inactive}
        tone="danger"
        description="Produk dinonaktifkan"
      />
    </div>
  );
}