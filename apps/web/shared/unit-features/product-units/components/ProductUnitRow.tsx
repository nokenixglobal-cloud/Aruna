// ======================================================
// apps/web/shared/unit-features/product-units/components/ProductUnitRow.tsx
// ======================================================

"use client";

import {
  Pencil,
  Power,
  Trash2,
} from "lucide-react";

import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";

import type {
  ProductUnit,
  ProductUnitsMode,
} from "../types/ProductUnits.types";

// =====================================================
// TYPES
// =====================================================

type ProductUnitRowProps = {
  item: ProductUnit;
  index: number;
  mode: ProductUnitsMode;

  onEdit: (
    item: ProductUnit,
  ) => void;

  onToggle?: (
    id: string,
  ) => void;

  onDelete: (
    id: string,
  ) => void;
};

// =====================================================
// COMPONENT
// =====================================================

export default function ProductUnitRow({
  item,
  index,
  mode,
  onEdit,
  onToggle,
  onDelete,
}: ProductUnitRowProps) {
  const isMaster =
    mode === "SYSTEM";

  const isConfiguration =
    mode === "TENANT" ||
    mode === "UNIT";

  const isMasterConfiguration =
    isConfiguration &&
    Boolean(
      item.master_product_unit_id,
    );

  return (
    <div
      className="
        group
        flex
        min-h-9
        items-center
        gap-3
        rounded-xl
        border
        border-transparent
        px-2
        py-1
        transition-all
        duration-150
        hover:border-[var(--border-soft)]
        hover:bg-[var(--surface-soft)]
      "
    >

      {/* =================================================
          INDEX
      ================================================= */}

      <span
        className="
          w-6
          shrink-0
          text-right
          font-mono
          text-[10px]
          font-semibold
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
          actions={
            isMaster
              ? [
                  {
                    label:
                      item.is_active
                        ? "Nonaktifkan"
                        : "Aktifkan",

                    icon: (
                      <Power
                        size={16}
                      />
                    ),

                    onClick: () =>
                      onToggle?.(
                        item.id,
                      ),
                  },

                  {
                    label:
                      "Edit",

                    icon: (
                      <Pencil
                        size={16}
                      />
                    ),

                    onClick: () =>
                      onEdit(
                        item,
                      ),
                  },

                  {
                    label:
                      "Hapus",

                    icon: (
                      <Trash2
                        size={16}
                      />
                    ),

                    danger: true,

                    onClick: () =>
                      onDelete(
                        item.id,
                      ),
                  },
                ]
              : [
                  {
                    label:
                      "Edit",

                    icon: (
                      <Pencil
                        size={16}
                      />
                    ),

                    onClick: () =>
                      onEdit(
                        item,
                      ),
                  },

                  {
                    label:
                      "Hapus",

                    icon: (
                      <Trash2
                        size={16}
                      />
                    ),

                    danger: true,

                    onClick: () =>
                      onDelete(
                        item.id,
                      ),
                  },
                ]
          }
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
          gap-x-3
          gap-y-1
        "
      >

        {/* NAME */}

        <span
          className="
            min-w-20
            truncate
            text-sm
            font-semibold
            text-[var(--fg)]
          "
          title={item.name}
        >
          {item.name}
        </span>

        {/* SYMBOL */}

        <span
          className="
            shrink-0
            rounded-lg
            bg-[var(--surface-soft)]
            px-2
            py-1
            font-mono
            text-[10px]
            font-semibold
            text-[var(--primary)]
          "
          title="Simbol"
        >
          {item.symbol || "-"}
        </span>

        {/* DESCRIPTION */}

        {item.description && (
          <span
            className="
              min-w-0
              max-w-md
              truncate
              text-[10px]
              text-[var(--text-soft)]
            "
            title={
              item.description
            }
          >
            {item.description}
          </span>
        )}

        {/* DEFAULT SYSTEM */}

        {isMasterConfiguration && (
          <span
            className="
              shrink-0
              rounded-lg
              bg-[var(--brand-primary-soft)]
              px-2
              py-1
              text-[10px]
              font-semibold
              text-[var(--primary)]
            "
          >
            Default System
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
            item.is_active !== false
          }
        />
      </div>

    </div>
  );
}

