//===================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\components\RevisionBudgetSelector.tsx
//===================================================================

"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

/* =====================================================
   TYPES
===================================================== */

export type RevisionBudgetOption = {
  value: string;
  label: string;
};

interface RevisionBudgetSelectorProps {
  selectedPeriod: string;
  selectedBudgetId: string;

  periodOptions: RevisionBudgetOption[];
  budgetOptions: RevisionBudgetOption[];

  onPeriodChange: (
    value: string | string[],
  ) => void;

  onBudgetChange: (
    value: string | string[],
  ) => void;

  disabled?: boolean;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function RevisionBudgetSelector({
  selectedPeriod,
  selectedBudgetId,
  periodOptions,
  budgetOptions,
  onPeriodChange,
  onBudgetChange,
  disabled = false,
}: RevisionBudgetSelectorProps) {
  const budgetDisabled =
    disabled ||
    !selectedPeriod;

  return (
    <GlassCard className="space-y-4">
      {/* =================================================
          HEADER
      ================================================= */}

      <div>
        <p
          className="
            text-[9px]
            font-bold
            uppercase
            tracking-[0.16em]
            text-[var(--primary)]
          "
        >
          Pilih Anggaran
        </p>

        <p
          className="
            mt-1
            text-xs
            text-[var(--text-soft)]
          "
        >
          Pilih periode dan anggaran aktif
          yang akan dibuat revisinya.
        </p>
      </div>

      {/* =================================================
          SELECTORS
      ================================================= */}

      <div
        className="
          grid
          gap-4
          md:grid-cols-2
        "
      >
        {/* =================================================
            PERIODE
        ================================================= */}

        <SearchableSelect
          label="Periode Anggaran"
          value={selectedPeriod}
          onChange={onPeriodChange}
          options={periodOptions}
          disabled={disabled}
        />

        {/* =================================================
            ANGGARAN
        ================================================= */}

        <SearchableSelect
          label="Anggaran"
          value={selectedBudgetId}
          onChange={onBudgetChange}
          options={budgetOptions}
          disabled={budgetDisabled}
        />
      </div>

      {/* =================================================
          HELPER
      ================================================= */}

      {!selectedPeriod && !disabled && (
        <p
          className="
            text-[9px]
            text-[var(--text-soft)]
          "
        >
          Pilih periode terlebih dahulu
          untuk menampilkan daftar anggaran.
        </p>
      )}
    </GlassCard>
  );
}