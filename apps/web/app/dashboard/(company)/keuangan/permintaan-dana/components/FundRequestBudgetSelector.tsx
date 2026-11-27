//=========================================================================================
// apps\web\app\dashboard\(company)\keuangan\permintaan-dana\components\FundRequestBudgetSelector.tsx
//=========================================================================================

"use client";

import { useMemo } from "react";

import {
  CheckCircle2,
  WalletCards,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

/* =====================================================
   TYPES
===================================================== */

export type FundRequestBudgetItem = {
  id: string;

  expense_category_id?: string | null;
  expense_category_name?: string | null;
  expense_category_description?: string | null;

  expense_type_id?: string | null;
  expense_type_name?: string | null;
  expense_type_description?: string | null;

  budget_amount?: number | null;
  realization_total?: number | null;

  note?: string | null;
};

export type FundRequestBudgetAllocation = {
  id: string;
  name: string;

  company_unit_uuid?: string | null;

  items?: FundRequestBudgetItem[];
};

export type FundRequestBudget = {
  id: string;
  name?: string | null;

  period_year?: number | null;
  period_month?: number | null;

  status?: string | null;

  total_budget?: number | null;

  allocations?: FundRequestBudgetAllocation[];
};

type Props = {
  budgets: FundRequestBudget[];

  budgetId: string;
  allocationId: string;
  categoryId: string;
  typeId: string;

  loadingBudgets?: boolean;
  loadingBudgetDetail?: boolean;

  onBudgetChange: (
    budgetId: string,
  ) => void;

  onAllocationChange: (
    allocationId: string,
  ) => void;

  onCategoryChange: (
    categoryId: string,
  ) => void;

  onTypeChange: (
    typeId: string,
  ) => void;

  disabled?: boolean;
};

/* =====================================================
   HELPERS
===================================================== */

const formatPeriod = (
  month?: number | null,
  year?: number | null,
) => {
  if (!month || !year) {
    return "-";
  }

  return new Date(
    year,
    month - 1,
  ).toLocaleString("id-ID", {
    month: "long",
    year: "numeric",
  });
};

/* =====================================================
   COMPONENT
===================================================== */

export default function FundRequestBudgetSelector({
  budgets,

  budgetId,
  allocationId,
  categoryId,
  typeId,

  loadingBudgets = false,
  loadingBudgetDetail = false,

  onBudgetChange,
  onAllocationChange,
  onCategoryChange,
  onTypeChange,

  disabled = false,
}: Props) {
  /* ===================================================
     SELECTED BUDGET
  =================================================== */

  const selectedBudget =
    useMemo(
      () =>
        budgets.find(
          (budget) =>
            budget.id ===
            budgetId,
        ) ?? null,
      [
        budgets,
        budgetId,
      ],
    );

  /* ===================================================
     ALLOCATIONS
  =================================================== */

  const allocations =
    selectedBudget?.allocations ??
    [];

  /* ===================================================
     SELECTED ALLOCATION
  =================================================== */

  const selectedAllocation =
    useMemo(
      () =>
        allocations.find(
          (allocation) =>
            allocation.id ===
            allocationId,
        ) ?? null,
      [
        allocations,
        allocationId,
      ],
    );

  /* ===================================================
     CATEGORY OPTIONS
  =================================================== */

  const categoryOptions =
    useMemo(() => {
      const map =
        new Map<
          string,
          {
            value: string;
            label: string;
          }
        >();

      for (
        const item of
          selectedAllocation?.items ??
          []
      ) {
        if (
          !item.expense_category_id
        ) {
          continue;
        }

        if (
          map.has(
            item.expense_category_id,
          )
        ) {
          continue;
        }

        map.set(
          item.expense_category_id,
          {
            value:
              item.expense_category_id,

            label:
              item.expense_category_name ??
              "-",
          },
        );
      }

      return Array.from(
        map.values(),
      ).sort(
        (
          a,
          b,
        ) =>
          a.label.localeCompare(
            b.label,
            "id",
          ),
      );
    }, [selectedAllocation]);

  /* ===================================================
     TYPE OPTIONS
  =================================================== */

  const typeOptions =
    useMemo(() => {
      const map =
        new Map<
          string,
          {
            value: string;
            label: string;
          }
        >();

      for (
        const item of
          selectedAllocation?.items ??
          []
      ) {
        if (
          item.expense_category_id !==
            categoryId ||
          !item.expense_type_id
        ) {
          continue;
        }

        if (
          map.has(
            item.expense_type_id,
          )
        ) {
          continue;
        }

        map.set(
          item.expense_type_id,
          {
            value:
              item.expense_type_id,

            label:
              item.expense_type_name ??
              "-",
          },
        );
      }

      return Array.from(
        map.values(),
      ).sort(
        (
          a,
          b,
        ) =>
          a.label.localeCompare(
            b.label,
            "id",
          ),
      );
    }, [
      selectedAllocation,
      categoryId,
    ]);

  /* ===================================================
     SELECTED ITEM
  =================================================== */

  const selectedItem =
    useMemo(
      () =>
        selectedAllocation?.items?.find(
          (item) =>
            item.expense_type_id ===
              typeId &&
            item.expense_category_id ===
              categoryId,
        ) ?? null,
      [
        selectedAllocation,
        categoryId,
        typeId,
      ],
    );

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <GlassCard
      className="
        w-full
        overflow-hidden
        p-0
      "
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          border-b
          border-[var(--border-soft)]
          px-5
          py-5
          sm:px-6
          sm:py-6
        "
      >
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
              ring-1
              ring-[var(--primary)]/10
            "
          >
            <WalletCards
              size={18}
            />
          </div>

          <div className="min-w-0">
            <p
              className="
                text-[9px]
                font-bold
                uppercase
                tracking-[0.16em]
                text-[var(--primary)]
              "
            >
              Tahap 01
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
              Tentukan Pos Anggaran
            </h2>

            <p
              className="
                mt-1
                max-w-2xl
                text-xs
                leading-5
                text-[var(--text-soft)]
              "
            >
              Pilih periode anggaran terlebih
              dahulu, kemudian tentukan alokasi,
              kategori, dan type pengeluaran.
            </p>
          </div>
        </div>
      </div>

      {/* =================================================
          SELECTOR AREA
      ================================================= */}

      <div
        className="
          grid
          grid-cols-1
          gap-x-5
          gap-y-5
          p-5
          sm:p-6
          md:grid-cols-2
        "
      >
        {/* =================================================
            PERIODE / ANGGARAN
        ================================================= */}

        <div className="min-w-0">
          <SearchableSelect
            label="Periode / Anggaran"
            value={budgetId}
            onChange={onBudgetChange}
            disabled={
              disabled ||
              loadingBudgets
            }
            placeholder="Pilih periode / anggaran"
            searchPlaceholder="Cari anggaran..."
            emptyMessage="Anggaran tidak ditemukan"
            options={budgets.map(
              (budget) => ({
                value: budget.id,
                label:
                  `${budget.name ?? "Anggaran"} — ${formatPeriod(
                    budget.period_month,
                    budget.period_year,
                  )}`,
              }),
            )}
          />

          {selectedBudget && (
            <div
              className="
                mt-2.5
                flex
                min-h-8
                items-center
                gap-2
                rounded-lg
                bg-[var(--brand-primary-soft)]
                px-3
                py-2
              "
            >
              <CheckCircle2
                size={13}
                className="shrink-0 text-[var(--success)]"
              />

              <span
                className="
                  min-w-0
                  truncate
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                Periode{" "}
                <strong className="font-semibold text-[var(--fg)]">
                  {formatPeriod(
                    selectedBudget.period_month,
                    selectedBudget.period_year,
                  )}
                </strong>
              </span>
            </div>
          )}
        </div>

        {/* =================================================
            ALOKASI
        ================================================= */}

        <div className="min-w-0">
          <SearchableSelect
            label="Alokasi Anggaran"
            value={allocationId}
            onChange={onAllocationChange}
            disabled={
              disabled ||
              !budgetId ||
              loadingBudgetDetail
            }
            placeholder="Pilih alokasi anggaran"
            searchPlaceholder="Cari alokasi..."
            emptyMessage="Alokasi tidak ditemukan"
            options={allocations.map(
              (allocation) => ({
                value: allocation.id,
                label: allocation.name,
              }),
            )}
          />

          {!budgetId && (
            <p className="mt-2 text-[9px] leading-4 text-[var(--text-soft)]">
              Pilih periode anggaran terlebih dahulu.
            </p>
          )}
        </div>

        {/* =================================================
            KATEGORI
        ================================================= */}

        <div className="min-w-0">
          <SearchableSelect
            label="Kategori Pengeluaran"
            value={categoryId}
            onChange={onCategoryChange}
            disabled={
              disabled ||
              !allocationId
            }
            placeholder="Pilih kategori pengeluaran"
            searchPlaceholder="Cari kategori..."
            emptyMessage="Kategori tidak ditemukan"
            options={categoryOptions}
          />

          {!allocationId && (
            <p className="mt-2 text-[9px] leading-4 text-[var(--text-soft)]">
              Pilih alokasi anggaran terlebih dahulu.
            </p>
          )}
        </div>

        {/* =================================================
            TYPE
        ================================================= */}

        <div className="min-w-0">
          <SearchableSelect
            label="Type Pengeluaran"
            value={typeId}
            onChange={onTypeChange}
            disabled={
              disabled ||
              !categoryId
            }
            placeholder="Pilih type pengeluaran"
            searchPlaceholder="Cari type..."
            emptyMessage="Type pengeluaran tidak ditemukan"
            options={typeOptions}
          />

          {!categoryId && (
            <p className="mt-2 text-[9px] leading-4 text-[var(--text-soft)]">
              Pilih kategori terlebih dahulu.
            </p>
          )}
        </div>

        {/* =================================================
            SELECTED ITEM CONTEXT
        ================================================= */}

        {selectedItem && (
          <div
            className="
              flex
              items-center
              gap-3
              border-t
              border-[var(--border-soft)]
              pt-5
            "
          >
            <div
              className="
                flex
                h-8
                w-8
                shrink-0
                items-center
                justify-center
                rounded-lg
                bg-[var(--success)]/10
              "
            >
              <CheckCircle2
                size={16}
                className="
                  text-[var(--success)]
                "
              />
            </div>

            <div className="min-w-0">
              <p
                className="
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.14em]
                  text-[var(--success)]
                "
              >
                Pos Anggaran Terpilih
              </p>

              <p
                className="
                  mt-0.5
                  truncate
                  text-sm
                  font-bold
                  text-[var(--fg)]
                "
              >
                {selectedItem.expense_type_name ??
                  "-"}
              </p>
            </div>
          </div>
        )}
      </div>
    </GlassCard>
  );
}