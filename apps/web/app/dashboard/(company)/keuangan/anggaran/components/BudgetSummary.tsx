//================================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\components\BudgetSummary.tsx
//================================================================================

"use client";

import {
  Wallet,
  PieChart,
  AlertTriangle,
  FileText,
  CheckCircle2,
  Clock3,
  LockKeyhole,
} from "lucide-react";

import SummaryCard from "@/components/ui/cards/SummaryCard";

/* =====================================================
   TYPES
===================================================== */

interface BudgetSummaryProps {
  totalAnggaran: number;
  totalRealisasi: number;
  sisaAnggaran: number;
  realizationPercentage: number;

  totalBudgetCount: number;
  activeCount: number;
  draftCount: number;
  closedCount: number;
}

/* =====================================================
   HELPERS
===================================================== */

const formatCurrency = (value: number) =>
  `Rp ${Number(value || 0).toLocaleString(
    "id-ID",
  )}`;

/* =====================================================
   COMPONENT
===================================================== */

export default function BudgetSummary({
  totalAnggaran,
  totalRealisasi,
  sisaAnggaran,
  realizationPercentage,
  totalBudgetCount,
  activeCount,
  draftCount,
  closedCount,
}: BudgetSummaryProps) {
  return (
    <div className="space-y-4">
      {/* =================================================
          FINANCIAL SUMMARY
      ================================================= */}

      <div
        className="
          grid
          grid-cols-1
          gap-4
          md:grid-cols-3
        "
      >
        <SummaryCard
          title="Total Anggaran"
          value={formatCurrency(
            totalAnggaran,
          )}
          icon={Wallet}
          accent="blue"
        />

        <SummaryCard
          title="Realisasi"
          value={formatCurrency(
            totalRealisasi,
          )}
          icon={PieChart}
          accent="emerald"
        />

        <SummaryCard
          title={
            sisaAnggaran >= 0
              ? "Sisa Anggaran"
              : "Over Budget"
          }
          value={formatCurrency(
            Math.abs(
              sisaAnggaran,
            ),
          )}
          icon={AlertTriangle}
          accent={
            sisaAnggaran >= 0
              ? "amber"
              : "red"
          }
        />
      </div>

      {/* =================================================
          REALIZATION PROGRESS
      ================================================= */}

      <div
        className="
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          p-4
          sm:p-5
        "
      >
        <div
          className="
            flex
            flex-col
            gap-3
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >
          <div>
            <div
              className="
                flex
                items-center
                gap-2
              "
            >
              <div
                className="
                  flex
                  h-8
                  w-8
                  items-center
                  justify-center
                  rounded-xl
                  bg-[var(--brand-primary-soft)]
                  text-[var(--primary)]
                "
              >
                <PieChart size={15} />
              </div>

              <p
                className="
                  text-xs
                  font-bold
                  text-[var(--fg)]
                "
              >
                Realisasi Anggaran
              </p>
            </div>

            <p
              className="
                mt-1
                text-[10px]
                text-[var(--text-soft)]
              "
            >
              {realizationPercentage.toFixed(
                1,
              )}
              % dari total anggaran telah
              terealisasi.
            </p>
          </div>

          <div
            className="
              shrink-0
              rounded-full
              border
              border-[var(--border-soft)]
              bg-[var(--card)]
              px-3
              py-1.5
              text-[10px]
              font-semibold
              text-[var(--primary)]
            "
          >
            {formatCurrency(
              totalRealisasi,
            )}
          </div>
        </div>

        <div
          className="
            mt-4
            h-2
            overflow-hidden
            rounded-full
            bg-[var(--card)]
          "
        >
          <div
            className="
              h-full
              rounded-full
              transition-all
              duration-500
            "
            style={{
              width: `${Math.min(
                Math.max(
                  realizationPercentage,
                  0,
                ),
                100,
              )}%`,
              background:
                "linear-gradient(90deg, var(--primary), var(--secondary))",
            }}
          />
        </div>
      </div>

      {/* =================================================
          STATUS SUMMARY
      ================================================= */}

      <div
        className="
          grid
          grid-cols-2
          gap-3
          sm:grid-cols-4
        "
      >
        <StatusCard
          icon={FileText}
          label="Total Anggaran"
          value={totalBudgetCount}
          iconClass="
            bg-[var(--brand-primary-soft)]
            text-[var(--primary)]
          "
        />

        <StatusCard
          icon={CheckCircle2}
          label="Aktif"
          value={activeCount}
          iconClass="
            bg-[var(--success)]/10
            text-[var(--success)]
          "
        />

        <StatusCard
          icon={Clock3}
          label="Draft"
          value={draftCount}
          iconClass="
            bg-[var(--warning)]/10
            text-[var(--warning)]
          "
        />

        <StatusCard
          icon={LockKeyhole}
          label="Ditutup"
          value={closedCount}
          iconClass="
            bg-[var(--surface-soft)]
            text-[var(--text-soft)]
          "
        />
      </div>
    </div>
  );
}

/* =====================================================
   STATUS CARD
===================================================== */

interface StatusCardProps {
  icon: React.ElementType;
  label: string;
  value: number;
  iconClass: string;
}

function StatusCard({
  icon: Icon,
  label,
  value,
  iconClass,
}: StatusCardProps) {
  return (
    <div
      className="
        flex
        items-center
        gap-3
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        px-3
        py-3
        sm:px-4
      "
    >
      <div
        className={`
          flex
          h-8
          w-8
          shrink-0
          items-center
          justify-center
          rounded-xl
          ${iconClass}
        `}
      >
        <Icon size={15} />
      </div>

      <div className="min-w-0">
        <p
          className="
            truncate
            text-[10px]
            text-[var(--text-soft)]
          "
        >
          {label}
        </p>

        <p
          className="
            text-sm
            font-bold
            text-[var(--fg)]
          "
        >
          {value}
        </p>
      </div>
    </div>
  );
}