//======================================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\components\BudgetConfiguration.tsx
//======================================================================================

"use client";

import {
  CalendarDays,
  FileText,
} from "lucide-react";

import TextInput from "@/components/ui/forms/TextInput";

/* =====================================================
   TYPES
===================================================== */

interface BudgetConfigurationProps {
  budgetName: string;
  periodMonth?: number | string;
  periodYear?: number | string;

  onBudgetNameChange?: (
    value: string,
  ) => void;

  readOnly?: boolean;
}

/* =====================================================
   HELPERS
===================================================== */

const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const getMonthLabel = (
  month?: number | string,
) => {
  const value = Number(month);

  if (
    !value ||
    value < 1 ||
    value > 12
  ) {
    return "-";
  }

  return MONTHS[value - 1];
};

/* =====================================================
   COMPONENT
===================================================== */

export default function BudgetConfiguration({
  budgetName,
  periodMonth,
  periodYear,
  onBudgetNameChange,
  readOnly = false,
}: BudgetConfigurationProps) {
  return (
    <section
      className="
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        p-4
        sm:p-5
      "
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          flex
          items-start
          gap-3
        "
      >
        <div
          className="
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-xl
            bg-[var(--brand-primary-soft)]
            text-[var(--primary)]
          "
        >
          <FileText size={16} />
        </div>

        <div className="min-w-0">
          <p
            className="
              text-xs
              font-bold
              text-[var(--fg)]
            "
          >
            Konfigurasi Anggaran
          </p>

          <p
            className="
              mt-1
              text-[10px]
              leading-5
              text-[var(--text-soft)]
            "
          >
            Informasi dasar anggaran dan
            periode yang digunakan.
          </p>
        </div>
      </div>

      {/* =================================================
          FIELDS
      ================================================= */}

      <div
        className="
          mt-5
          grid
          grid-cols-1
          gap-4
          md:grid-cols-[minmax(0,1fr)_220px]
        "
      >
        {/* NAMA ANGGARAN */}

        <div className="min-w-0">
          <TextInput
            label="Nama Anggaran"
            value={budgetName}
            onChange={(value) =>
              onBudgetNameChange?.(
                String(value),
              )
            }
            disabled={
              readOnly ||
              !onBudgetNameChange
            }
            placeholder="Nama anggaran"
          />
        </div>

        {/* PERIODE */}

        <div
          className="
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--card)]
            px-3
            py-2.5
          "
        >
          <div
            className="
              flex
              items-center
              gap-2
            "
          >
            <CalendarDays
              size={14}
              className="
                shrink-0
                text-[var(--primary)]
              "
            />

            <span
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.1em]
                text-[var(--text-soft)]
              "
            >
              Periode
            </span>
          </div>

          <p
            className="
              mt-1.5
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            {getMonthLabel(
              periodMonth,
            )}{" "}
            {periodYear ?? ""}
          </p>
        </div>
      </div>
    </section>
  );
}