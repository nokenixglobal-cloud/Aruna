//==============================================================================
// apps\web\shared\base-features\expense-categories\components\ExpenseCategoryRow.tsx
//==============================================================================

"use client";

import {
  Pencil,
  Power,
  Trash2,
} from "lucide-react";

import IconAction from "@/components/ui/buttons/IconAction";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import StatusPill from "@/components/ui/common/StatusPill";

import type {
  ExpenseCategory,
} from "../types/expense-categories.types";


/* =====================================================
   PROPS
===================================================== */

interface ExpenseCategoryRowProps {
  category: ExpenseCategory;

  index: number;

  open: boolean;

  onToggleOpen: () => void;

  onEdit: (
    category: ExpenseCategory,
  ) => void;

  onToggle: (
    category: ExpenseCategory,
  ) => void;

  onDelete: (
    category: ExpenseCategory,
  ) => void;
}


/* =====================================================
   COMPONENT
===================================================== */

export default function ExpenseCategoryRow({
  category,
  index,
  open,
  onToggleOpen,
  onEdit,
  onToggle,
  onDelete,
}: ExpenseCategoryRowProps) {

  return (
    <div
      className="
        overflow-hidden
        bg-[var(--card)]
        transition-all
        duration-200
        hover:bg-[var(--surface-soft)]/30
      "
    >

      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          flex
          flex-col
          gap-4
          p-4
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >

        {/* =================================================
            CATEGORY INFO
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

          {/* =================================================
              EXPAND
          ================================================= */}

          <IconAction
            variant={
              open
                ? "chevron-down"
                : "chevron-right"
            }
            style="ghost"
            size="sm"
            onClick={onToggleOpen}
            title={
              open
                ? "Tutup kategori"
                : "Buka kategori"
            }
            className="
              shrink-0
              rounded-xl
              border
              border-transparent
              text-[var(--text-soft)]
              hover:border-[var(--border-soft)]
              hover:bg-[var(--surface-soft)]
              hover:text-[var(--primary)]
            "
          />


          {/* =================================================
              NUMBER
          ================================================= */}

          <span
            className="
              hidden
              w-7
              shrink-0
              font-mono
              text-xs
              font-semibold
              leading-5
              text-[var(--text-soft)]
              sm:block
            "
          >
            {index + 1}.
          </span>


          {/* =================================================
              ACTION
          ================================================= */}

          <RowActionMenu
            actions={[
              {
                label: "Edit",

                icon: (
                  <Pencil
                    size={16}
                  />
                ),

                onClick: () =>
                  onEdit(category),
              },

              {
                label:
                  category.isActive
                    ? "Nonaktifkan"
                    : "Aktifkan",

                icon: (
                  <Power
                    size={16}
                  />
                ),

                onClick: () =>
                  onToggle(category),
              },

              {
                label: "Hapus",

                icon: (
                  <Trash2
                    size={16}
                  />
                ),

                danger: true,

                onClick: () =>
                  onDelete(category),
              },
            ]}
          />


          {/* =================================================
              NAME + DESCRIPTION
          ================================================= */}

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

              {/* =================================================
                  NAME
              ================================================= */}

              <span
                className={`
                  min-w-0
                  truncate
                  text-sm
                  font-semibold
                  leading-5
                  ${
                    category.isActive
                      ? "text-[var(--primary)]"
                      : "text-[var(--text-soft)] line-through"
                  }
                `}
                title={
                  category.name
                }
              >
                {category.name}
              </span>


              {/* =================================================
                  SEPARATOR
              ================================================= */}

              {category.description && (
                <span
                  className="
                    shrink-0
                    text-xs
                    leading-5
                    text-[var(--text-soft)]
                    opacity-70
                  "
                >
                  |
                </span>
              )}


              {/* =================================================
                  DESCRIPTION
              ================================================= */}

              {category.description && (
                <span
                  className="
                    min-w-0
                    truncate
                    text-xs
                    leading-5
                    text-[var(--text-soft)]
                  "
                  title={
                    category.description
                  }
                >
                  {category.description}
                </span>
              )}


              {/* =================================================
                  STATUS
              ================================================= */}

              <StatusPill
                active={
                  category.isActive
                }
              />

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}