// ======================================================
// apps/web/shared/unit-features/brands/components/BrandRow.tsx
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
  Brand,
  BrandsMode,
} from "../types/Brands.types";

// =====================================================
// TYPES
// =====================================================

type BrandRowProps = {
  item: Brand;
  index: number;
  mode: BrandsMode;

  onEdit: (
    item: Brand,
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

export default function BrandRow({
  item,
  index,
  mode,
  onEdit,
  onToggle,
  onDelete,
}: BrandRowProps) {
  const isMaster =
    mode === "SYSTEM";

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
          ACTION MENU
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

        {/* KODE */}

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
          title="Kode"
        >
          {item.kode || "-"}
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

        {mode === "UNIT" &&
          item.master_brand_id && (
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

      <div className="shrink-0">
        <StatusPill
          active={
            item.is_active
          }
        />
      </div>

    </div>
  );
}

