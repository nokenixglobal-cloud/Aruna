//===================================================================
// apps\web\app\dashboard\(company)\keuangan\pengeluaran\components\ExpenseBudgetSummary.tsx
//===================================================================

"use client";

import {
  AlertCircle,
  CheckCircle2,
  WalletCards,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";

/* =====================================================
   TYPES
===================================================== */

export type ExpenseBudgetSummaryProps = {
  budgetAmount: number;
  realizationAmount: number;
  availableAmount: number;

  expenseAmount?: number;

  categoryName?: string | null;
  expenseTypeName?: string | null;

  mode?: "request" | "direct";

  formatRupiah?: (
    value: number,
  ) => string;
};

/* =====================================================
   HELPERS
===================================================== */

const defaultFormatRupiah = (
  value: number,
) =>
  `Rp ${(Number(value) || 0).toLocaleString(
    "id-ID",
  )}`;

/* =====================================================
   COMPONENT
===================================================== */

export default function ExpenseBudgetSummary({
  budgetAmount,
  realizationAmount,
  availableAmount,
  expenseAmount = 0,
  categoryName,
  expenseTypeName,
  mode = "direct",
  formatRupiah = defaultFormatRupiah,
}: ExpenseBudgetSummaryProps) {
  const safeBudgetAmount =
    Number(budgetAmount) || 0;

  const safeRealizationAmount =
    Number(realizationAmount) || 0;

  const safeAvailableAmount =
    Math.max(
      Number(availableAmount) || 0,
      0,
    );

  const safeExpenseAmount =
    Number(expenseAmount) || 0;

  const remainingAfterExpense =
    Math.max(
      safeAvailableAmount -
        safeExpenseAmount,
      0,
    );

  const exceedsBudget =
    safeExpenseAmount >
    safeAvailableAmount;

  const hasExpense =
    safeExpenseAmount > 0;

  const modeLabel =
    mode === "request"
      ? "Berdasarkan Permintaan Dana"
      : "Pengeluaran Langsung";

  return (
    <GlassCard className="space-y-5">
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
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-xl
            bg-[var(--brand-primary-soft)]
            text-[var(--primary)]
          "
        >
          <WalletCards size={18} />
        </div>

        <div className="min-w-0">
          <p
            className="
              text-[9px]
              font-bold
              uppercase
              tracking-[0.15em]
              text-[var(--primary)]
            "
          >
            Kontrol Anggaran
          </p>

          <h2
            className="
              mt-1
              text-base
              font-bold
              text-[var(--fg)]
              sm:text-lg
            "
          >
            Ringkasan Pagu & Realisasi
          </h2>

          <p
            className="
              mt-1
              text-xs
              leading-5
              text-[var(--text-soft)]
            "
          >
            {modeLabel}. Pastikan transaksi
            tidak melebihi sisa anggaran
            yang tersedia.
          </p>
        </div>
      </div>

      {/* =================================================
          POSITION
      ================================================= */}

      {(categoryName ||
        expenseTypeName) && (
        <div
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-4
            py-3
          "
        >
          <p
            className="
              mb-2
              text-[9px]
              font-bold
              uppercase
              tracking-[0.12em]
              text-[var(--text-soft)]
            "
          >
            Pos Pengeluaran
          </p>

          <div
            className="
              flex
              flex-wrap
              items-center
              gap-2
            "
          >
            {categoryName && (
              <span
                className="
                  rounded-lg
                  bg-[var(--card)]
                  px-2.5
                  py-1
                  text-[10px]
                  font-semibold
                  text-[var(--text-soft)]
                "
              >
                {categoryName}
              </span>
            )}

            {categoryName &&
              expenseTypeName && (
                <span
                  className="
                    text-[var(--text-soft)]
                  "
                >
                  /
                </span>
              )}

            {expenseTypeName && (
              <span
                className="
                  rounded-lg
                  bg-[var(--brand-primary-soft)]
                  px-2.5
                  py-1
                  text-[10px]
                  font-semibold
                  text-[var(--primary)]
                "
              >
                {expenseTypeName}
              </span>
            )}
          </div>
        </div>
      )}

      {/* =================================================
          SUMMARY GRID
      ================================================= */}

      <div
        className="
          grid
          gap-3
          sm:grid-cols-2
          xl:grid-cols-4
        "
      >
        {/* PAGU */}

        <div
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]/50
            p-4
          "
        >
          <p
            className="
              text-[9px]
              font-bold
              uppercase
              tracking-[0.12em]
              text-[var(--text-soft)]
            "
          >
            Pagu Anggaran
          </p>

          <p
            className="
              mt-2
              text-sm
              font-bold
              text-[var(--fg)]
            "
          >
            {formatRupiah(
              safeBudgetAmount,
            )}
          </p>
        </div>

        {/* REALISASI */}

        <div
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]/50
            p-4
          "
        >
          <p
            className="
              text-[9px]
              font-bold
              uppercase
              tracking-[0.12em]
              text-[var(--text-soft)]
            "
          >
            Realisasi
          </p>

          <p
            className="
              mt-2
              text-sm
              font-bold
              text-[var(--fg)]
            "
          >
            {formatRupiah(
              safeRealizationAmount,
            )}
          </p>
        </div>

        {/* TERSEDIA */}

        <div
          className="
            rounded-2xl
            border
            border-[var(--success)]/20
            bg-[var(--success)]/5
            p-4
          "
        >
          <p
            className="
              text-[9px]
              font-bold
              uppercase
              tracking-[0.12em]
              text-[var(--success)]
            "
          >
            Sisa Pagu
          </p>

          <p
            className="
              mt-2
              text-sm
              font-bold
              text-[var(--success)]
            "
          >
            {formatRupiah(
              safeAvailableAmount,
            )}
          </p>
        </div>

        {/* SETELAH TRANSAKSI */}

        <div
          className={`
            rounded-2xl
            border
            p-4
            ${
              exceedsBudget
                ? "border-[var(--danger)]/25 bg-[var(--danger)]/5"
                : "border-[var(--primary)]/20 bg-[var(--brand-primary-soft)]"
            }
          `}
        >
          <p
            className="
              text-[9px]
              font-bold
              uppercase
              tracking-[0.12em]
              text-[var(--text-soft)]
            "
          >
            Sisa Setelah Transaksi
          </p>

          <p
            className={`
              mt-2
              text-sm
              font-bold
              ${
                exceedsBudget
                  ? "text-[var(--danger)]"
                  : "text-[var(--primary)]"
              }
            `}
          >
            {formatRupiah(
              remainingAfterExpense,
            )}
          </p>
        </div>
      </div>

      {/* =================================================
          TRANSACTION INFO
      ================================================= */}

      {hasExpense && (
        <div
          className={`
            flex
            items-start
            gap-3
            rounded-2xl
            border
            px-4
            py-3
            ${
              exceedsBudget
                ? "border-[var(--danger)]/25 bg-[var(--danger)]/5"
                : "border-[var(--success)]/20 bg-[var(--success)]/5"
            }
          `}
        >
          {exceedsBudget ? (
            <AlertCircle
              size={18}
              className="
                mt-0.5
                shrink-0
                text-[var(--danger)]
              "
            />
          ) : (
            <CheckCircle2
              size={18}
              className="
                mt-0.5
                shrink-0
                text-[var(--success)]
              "
            />
          )}

          <div className="min-w-0">
            <p
              className={`
                text-xs
                font-bold
                ${
                  exceedsBudget
                    ? "text-[var(--danger)]"
                    : "text-[var(--success)]"
                }
              `}
            >
              {exceedsBudget
                ? "Pagu Tidak Mencukupi"
                : "Anggaran Mencukupi"}
            </p>

            <p
              className="
                mt-1
                text-[10px]
                leading-4
                text-[var(--text-soft)]
              "
            >
              {exceedsBudget
                ? `Nominal transaksi ${formatRupiah(
                    safeExpenseAmount,
                  )} melebihi sisa pagu ${formatRupiah(
                    safeAvailableAmount,
                  )}.`
                : `Transaksi sebesar ${formatRupiah(
                    safeExpenseAmount,
                  )} masih berada dalam sisa pagu.`}
            </p>
          </div>
        </div>
      )}
    </GlassCard>
  );
}