//================================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\components\BudgetItemRow.tsx
//================================================================================

"use client";

/* =====================================================
   TYPES
===================================================== */

export type BudgetItemRowData = {
  id: string;
  expense_type_id?: string | null;
  expense_type_name?: string | null;
  expense_type_description?: string | null;
  budget_amount: number;
  realization_total?: number | null;
};

interface BudgetItemRowProps {
  item: BudgetItemRowData;
  index: number;
  onDetail?: () => void;
}

/* =====================================================
   HELPERS
===================================================== */

const formatRupiah = (
  value: number,
) =>
  `Rp ${(Number(value) || 0).toLocaleString(
    "id-ID",
  )}`;

/* =====================================================
   COMPONENT
===================================================== */

export default function BudgetItemRow({
  item,
  index,
  onDetail,
}: BudgetItemRowProps) {
  const budget =
    Number(
      item.budget_amount ?? 0,
    );

  const realization =
    Number(
      item.realization_total ?? 0,
    );

  const remaining =
    budget - realization;

  return (
    <button
      type="button"
      onClick={onDetail}
      disabled={!onDetail}
      className="
        group
        grid
        w-full
        min-w-0
        grid-cols-1
        gap-3
        border-b
        border-[var(--border-soft)]
        bg-transparent
        px-3
        py-3
        text-left
        last:border-b-0
        transition-colors
        duration-150
        hover:bg-[var(--surface-soft)]/40
        focus:outline-none
        focus-visible:bg-[var(--surface-soft)]/50
        focus-visible:ring-2
        focus-visible:ring-inset
        focus-visible:ring-[var(--primary)]
        disabled:cursor-default
        sm:grid-cols-[44px_minmax(0,1fr)_160px_160px]
        sm:items-center
        sm:gap-3
        sm:px-4
      "
    >
      {/* =================================================
          NO
      ================================================= */}

      <div
        className="
          flex
          items-center
          text-[10px]
          font-medium
          text-[var(--text-soft)]
        "
      >
        <span className="sm:hidden">
          No.{" "}
        </span>

        <span>
          {index + 1}.
        </span>
      </div>

      {/* =================================================
          JENIS PENGELUARAN
      ================================================= */}
      <div className="min-w-0">
        <p
          className="
            mb-0.5
            text-[9px]
            font-semibold
            uppercase
            tracking-[0.08em]
            text-[var(--text-soft)]
            sm:hidden
          "
        >
          Jenis Pengeluaran
        </p>

        <div
          className="
            flex
            min-w-0
            items-center
            gap-2
          "
        >
          {/* JENIS PENGELUARAN */}

          <p
            className="
              min-w-0
              shrink-0
              truncate
              text-xs
              font-medium
              text-[var(--fg)]
              transition-colors
              duration-150
              group-hover:text-[var(--primary)]
            "
            title={
              item.expense_type_name ??
              "-"
            }
          >
            {item.expense_type_name || "-"}
          </p>

          {/* PEMISAH */}

          {item.expense_type_description && (
            <>
              <span
                className="
                  shrink-0
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                |
              </span>

              {/* KETERANGAN */}

              <p
                className="
                  min-w-0
                  truncate
                  text-[10px]
                  text-[var(--text-soft)]
                "
                title={
                  item.expense_type_description
                }
              >
                {item.expense_type_description}
              </p>
            </>
          )}
        </div>
      </div>

      {/* =================================================
          REALISASI
      ================================================= */}

      <div
        className="
          text-left
          sm:text-right
        "
      >
        <p
          className="
            mb-0.5
            text-[9px]
            font-semibold
            uppercase
            tracking-[0.08em]
            text-[var(--text-soft)]
            sm:hidden
          "
        >
          Realisasi
        </p>

        <p
          className="
            text-xs
            font-semibold
            text-[var(--fg)]
          "
        >
          {formatRupiah(
            realization,
          )}
        </p>
      </div>

      {/* =================================================
          SISA ANGGARAN
      ================================================= */}

      <div
        className="
          text-left
          sm:text-right
        "
      >
        <p
          className="
            mb-0.5
            text-[9px]
            font-semibold
            uppercase
            tracking-[0.08em]
            text-[var(--text-soft)]
            sm:hidden
          "
        >
          {remaining >= 0
            ? "Sisa Anggaran"
            : "Over Budget"}
        </p>

        <p
          className={`text-xs font-bold ${
            remaining >= 0
              ? "text-[var(--success)]"
              : "text-[var(--danger)]"
          }`}
        >
          {formatRupiah(
            Math.abs(
              remaining,
            ),
          )}
        </p>
      </div>
    </button>
  );
}