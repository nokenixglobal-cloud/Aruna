//==============================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\components\BudgetGroup.tsx
//==============================================================================

"use client";

import { FolderOpen } from "lucide-react";
import IconAction from "@/components/ui/buttons/IconAction";

import BudgetItemRow, {
  BudgetItemRowData,
} from "./BudgetItemRow";

import StatusPill from "@/components/ui/common/StatusPill";

/* =====================================================
   TYPES
===================================================== */

export interface BudgetGroupData {
  id: string;
  name: string;
  description?: string | null;
  status?: "draft" | "active" | "closed";
  items: BudgetItemRowData[];
}

interface BudgetGroupProps {
  group: BudgetGroupData;
  index?: number;
  open?: boolean;
  onToggle?: () => void;
  onItemDetail?: (itemId: string) => void;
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

export default function BudgetGroup({
  group,
  index,
  open = false,
  onToggle,
  onItemDetail,
}: BudgetGroupProps) {
  const items =
    group.items ?? [];

  const totalBudget =
    items.reduce(
      (sum, item) =>
        sum +
        Number(
          item.budget_amount ?? 0,
        ),
      0,
    );

  const totalRealization =
    items.reduce(
      (sum, item) =>
        sum +
        Number(
          item.realization_total ?? 0,
        ),
      0,
    );

  const remaining =
    totalBudget -
    totalRealization;

  const description =
    group.description?.trim() || null;

  return (
    <div
      className="
        overflow-hidden
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        transition-all
        duration-200
        hover:border-[var(--primary)]/20
      "
    >

      {/* =================================================
          CATEGORY HEADER
      ================================================= */}

      <div
        role="button"
        tabIndex={0}
        onClick={onToggle}
        onKeyDown={(event) => {
          if (
            event.key === "Enter" ||
            event.key === " "
          ) {
            event.preventDefault();
            onToggle?.();
          }
        }}
        className="
          flex
          w-full
          cursor-pointer
          flex-col
          gap-4
          px-4
          py-4
          text-left
          transition-colors
          duration-200
          hover:bg-[var(--surface-soft)]/30
          focus:outline-none
          focus-visible:ring-2
          focus-visible:ring-inset
          focus-visible:ring-[var(--primary)]
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >

        {/* =================================================
            LEFT
        ================================================= */}

        <div
          className="
            flex
            min-w-0
            flex-1
            items-center
            gap-3
          "
        >

          {/* CHEVRON */}

          <IconAction
            variant={
              open
                ? "chevron-down"
                : "chevron-right"
            }
            style="ghost"
            size="sm"
            onClick={(event) => {
              event.stopPropagation();
              onToggle?.();
            }}
            title={
              open
                ? "Tutup kelompok anggaran"
                : "Buka kelompok anggaran"
            }
            className="
              shrink-0
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--primary)]

              hover:bg-[var(--primary)]/10
              hover:text-[var(--primary)]
            "
          />


          {/* NUMBER */}

          {typeof index === "number" && (
            <span
              className="
                hidden
                w-5
                shrink-0
                text-center
                text-[10px]
                font-medium
                text-[var(--text-soft)]
                sm:block
              "
            >
              {index + 1}.
            </span>
          )}


          {/* CATEGORY ICON */}

          <span
            className="
              flex
              h-8
              w-8
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--surface-soft)]
              text-[var(--primary)]
            "
          >
            <FolderOpen size={16} />
          </span>


          {/* NAME */}

          <div
            className="
              min-w-0
              flex-1
            "
          >

            <div
              className="
                flex
                min-w-0
                flex-wrap
                items-center
                gap-x-2
                gap-y-1
              "
            >

              <span
                className="
                  min-w-0
                  truncate
                  text-sm
                  font-bold
                  text-[var(--fg)]
                "
                title={group.name}
              >
                {group.name}
              </span>


              {description && (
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

                  <span
                    className="
                      min-w-0
                      truncate
                      text-[10px]
                      font-medium
                      text-[var(--text-soft)]
                    "
                    title={description}
                  >
                    {description}
                  </span>
                </>
              )}


              {group.status && (
                <StatusPill
                  status={group.status}
                  size="xs"
                />
              )}

            </div>


            {/* META */}

            <p
              className="
                mt-1
                text-[9px]
                text-[var(--text-soft)]
              "
            >
              {items.length} jenis pengeluaran
            </p>

          </div>

        </div>


        {/* =================================================
            TOTAL / REMAINING
        ================================================= */}

        <div
          className="
            flex
            shrink-0
            items-center
            justify-between
            gap-6
            sm:justify-end
          "
        >

          {/* TOTAL */}

          <div
            className="
              text-left
              sm:text-right
            "
          >
            <p
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.1em]
                text-[var(--text-soft)]
              "
            >
              Total
            </p>

            <p
              className="
                mt-0.5
                text-xs
                font-bold
                text-[var(--primary)]
                sm:text-sm
              "
            >
              {formatRupiah(
                totalBudget,
              )}
            </p>
          </div>


          {/* SISA */}

          <div
            className="
              text-right
            "
          >
            <p
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.1em]
                text-[var(--text-soft)]
              "
            >
              {remaining >= 0
                ? "Sisa"
                : "Over Budget"}
            </p>

            <p
              className={`
                mt-0.5
                text-xs
                font-bold
                sm:text-sm
                ${
                  remaining >= 0
                    ? "text-[var(--success)]"
                    : "text-[var(--danger)]"
                }
              `}
            >
              {formatRupiah(
                Math.abs(
                  remaining,
                ),
              )}
            </p>
          </div>

        </div>

      </div>


      {/* =================================================
          TYPES CONTENT
      ================================================= */}

      {open && (
        <div
          className="
            border-t
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]/40
          "
        >

          {/* =================================================
              TABLE HEADER

              SAMA PERSIS DENGAN GRID ITEM
          ================================================= */}

          <div
            className="
              hidden
              border-b
              border-[var(--border-soft)]
              bg-[var(--card)]
              px-4
              py-2.5
              text-[9px]
              font-semibold
              uppercase
              tracking-[0.1em]
              text-[var(--text-soft)]
              sm:ml-8
              sm:grid
              sm:grid-cols-[44px_minmax(0,1fr)_160px_160px]
              sm:items-center
              sm:gap-3
            "
          >

            <div>
              No
            </div>

            <div>
              Jenis Pengeluaran
            </div>

            <div className="text-right">
              Realisasi
            </div>

            <div className="text-right">
              Sisa Anggaran
            </div>

          </div>


          {/* =================================================
              ITEMS
          ================================================= */}

          {items.length > 0 ? (

            <div
              className="
                sm:ml-8
              "
            >

              {items.map(
                (
                  item,
                  itemIndex,
                ) => (
                <BudgetItemRow
                  key={item.id}
                  item={item}
                  index={itemIndex}
                  onDetail={() =>
                    onItemDetail?.(item.id)
                  }
                />
                ),
              )}

            </div>

          ) : (

            <div
              className="
                px-4
                py-8
                text-center
                text-xs
                text-[var(--text-soft)]
              "
            >
              Belum ada jenis pengeluaran.
            </div>

          )}

        </div>
      )}

    </div>
  );
}