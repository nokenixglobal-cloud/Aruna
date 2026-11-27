//==========================================================================
// apps\web\shared\base-features\expense-categories\components\ExpenseTypeRow.tsx
//==========================================================================

"use client";

import {
  Pencil,
  Power,
  Trash2,
} from "lucide-react";

import RowActionMenu from "@/components/ui/common/RowActionMenu";
import StatusPill from "@/components/ui/common/StatusPill";

import type {
  ExpenseType,
} from "../types/expense-categories.types";


/* =====================================================
   PROPS
===================================================== */

interface ExpenseTypeRowProps {
  type: ExpenseType;

  index: number;

  onEdit: (
    type: ExpenseType,
  ) => void;

  onToggle: (
    type: ExpenseType,
  ) => void;

  onDelete: (
    type: ExpenseType,
  ) => void;
}


/* =====================================================
   COMPONENT
===================================================== */

export default function ExpenseTypeRow({
  type,
  index,
  onEdit,
  onToggle,
  onDelete,
}: ExpenseTypeRowProps) {

  return (
    <div
      className="
        group
        ml-[90px]
        flex
        min-w-0
        items-center
        gap-3
        border-b
        border-[var(--border-soft)]
        px-2
        py-2.5
        last:border-b-0
        transition-colors
        duration-200
        hover:bg-[var(--surface-soft)]/60
        sm:px-3
      "
    >

      {/* =================================================
          NUMBER
      ================================================= */}

      <span
        className="
          w-6
          shrink-0
          font-mono
          text-xs
          font-semibold
          leading-5
          text-[var(--text-soft)]
        "
      >
        {index + 1}.
      </span>


      {/* =================================================
          ACTION
      ================================================= */}

      <div className="shrink-0">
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
                onEdit(type),
            },

            {
              label:
                type.isActive
                  ? "Nonaktifkan"
                  : "Aktifkan",

              icon: (
                <Power
                  size={16}
                />
              ),

              onClick: () =>
                onToggle(type),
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
                onDelete(type),
            },
          ]}
        />
      </div>


      {/* =================================================
          CONTENT
      ================================================= */}

      <div
        className="
          flex
          min-w-0
          flex-1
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
            font-medium
            leading-5
            ${
              type.isActive
                ? "text-[var(--fg)]"
                : "text-[var(--text-soft)] line-through"
            }
          `}
          title={
            type.name
          }
        >
          {type.name}
        </span>


        {/* =================================================
            SEPARATOR
        ================================================= */}

        {type.description && (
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

        {type.description && (
          <span
            className="
              min-w-0
              truncate
              text-xs
              leading-5
              text-[var(--text-soft)]
            "
            title={
              type.description
            }
          >
            {type.description}
          </span>
        )}

      </div>


      {/* =================================================
          STATUS
      ================================================= */}

      <div
        className="
          shrink-0
        "
      >
        <StatusPill
          active={
            type.isActive
          }
        />
      </div>

    </div>
  );
}