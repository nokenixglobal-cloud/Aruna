//===================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\components\RevisionSummary.tsx
//===================================================================

"use client";

import {
  Calendar,
  Wallet,
} from "lucide-react";

import SummaryCard from "@/components/ui/cards/SummaryCard";

/* =====================================================
   TYPES
===================================================== */

interface RevisionSummaryProps {
  totalBudget: number;
  totalRealization: number;
  remaining: number;

  formatRupiah: (
    value: number,
  ) => string;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function RevisionSummary({
  totalBudget,
  totalRealization,
  remaining,
  formatRupiah,
}: RevisionSummaryProps) {
  return (
    <div
      className="
        grid
        grid-cols-1
        gap-4
        md:grid-cols-3
      "
    >
      {/* =================================================
          TOTAL ANGGARAN TERAKHIR
      ================================================= */}

      <SummaryCard
        title="Total Anggaran Terakhir"
        value={formatRupiah(totalBudget)}
        icon={Wallet}
        accent="blue"
      />

      {/* =================================================
          TOTAL REALISASI
      ================================================= */}

      <SummaryCard
        title="Total Realisasi"
        value={formatRupiah(totalRealization)}
        icon={Calendar}
        accent="emerald"
      />

      {/* =================================================
          SISA / OVER BUDGET
      ================================================= */}

      <SummaryCard
        title={
          remaining >= 0
            ? "Sisa Anggaran Terakhir"
            : "Over Budget"
        }
        value={formatRupiah(
          Math.abs(remaining),
        )}
        icon={Wallet}
        accent={
          remaining >= 0
            ? "amber"
            : "red"
        }
      />
    </div>
  );
}