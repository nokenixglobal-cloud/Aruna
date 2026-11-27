//===============================================================================
// apps\web\shared\base-features\metode-pembayaran\components\MetodePembayaranRow.tsx
//===============================================================================

"use client";

import {
  Eye,
  Pencil,
  Power,
  Trash2,
} from "lucide-react";

import clsx from "clsx";

import RowActionMenu
  from "@/components/ui/common/RowActionMenu";

import StatusPill
  from "@/components/ui/common/StatusPill";

import type {
  MetodePembayaran,
  MetodePembayaranMode,
} from "../types/metode-pembayaran.types";

/* =====================================================
   PROPS
===================================================== */

interface MetodePembayaranRowProps {
  item: MetodePembayaran;

  index: number;

  mode: MetodePembayaranMode;

  onDetail?: (
    item: MetodePembayaran,
  ) => void;

  onEdit: (
    item: MetodePembayaran,
  ) => void;

  onDelete: (
    item: MetodePembayaran,
  ) => void;

  onToggle: (
    item: MetodePembayaran,
  ) => void;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function MetodePembayaranRow({
  item,
  index: _index,
  mode: _mode,
  onDetail,
  onEdit,
  onDelete,
  onToggle,
}: MetodePembayaranRowProps) {
  return (
    <div
      className="
        group
        border-b
        border-[var(--border-soft)]
        px-5
        py-3.5
        transition-colors
        duration-200
        last:border-b-0
        hover:bg-[var(--brand-primary-soft)]/30
      "
    >
      <div
        className="
          flex
          min-w-0
          items-center
          gap-5
        "
      >
        {/* ==========================================
            ACTION
        ========================================== */}

        <div className="shrink-0">
          <RowActionMenu
            actions={[
              ...(onDetail
                ? [
                    {
                      label:
                        "Detail",

                      icon: (
                        <Eye
                          size={16}
                        />
                      ),

                      onClick: () =>
                        onDetail(
                          item,
                        ),
                    },
                  ]
                : []),

              {
                label:
                  item.isActive
                    ? "Nonaktifkan"
                    : "Aktifkan",

                icon: (
                  <Power
                    size={16}
                  />
                ),

                onClick: () =>
                  onToggle(
                    item,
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

                danger:
                  true,

                icon: (
                  <Trash2
                    size={16}
                  />
                ),

                onClick: () =>
                  onDelete(
                    item,
                  ),
              },
            ]}
          />
        </div>

        {/* ==========================================
            STATUS
        ========================================== */}

        <div
          className="
            flex
            w-20
            shrink-0
            justify-center
          "
        >
          <StatusPill
            status={
              item.isActive
            }
            size="xs"
            variant="soft"
          />
        </div>

        {/* ==========================================
            PAYMENT METHOD
        ========================================== */}

        <div
          className="
            min-w-0
            flex-[1.6]
          "
        >
          <div
            className={clsx(
              "truncate",
              "text-sm",
              "font-semibold",
              "transition-colors",

              item.isActive
                ? [
                    "text-[var(--fg)]",
                    "group-hover:text-[var(--primary)]",
                  ]
                : [
                    "text-[var(--text-soft)]",
                    "line-through",
                  ],
            )}
          >
            {item.name}
          </div>

        </div>

        {/* ==========================================
            TYPE
        ========================================== */}

        <div
          className="
            flex
            w-36
            shrink-0
            justify-center
          "
        >
          <StatusPill
            label={
              item.type
            }
            color="blue"
            variant="soft"
            size="sm"
          />
        </div>

        {/* ==========================================
            DESCRIPTION
        ========================================== */}

        <div
          className="
            min-w-0
            flex-[1.5]
            truncate
            text-sm
            text-[var(--text-soft)]
          "
          title={
            item.description ||
            undefined
          }
        >
          {item.description ||
            "-"}
        </div>
      </div>
    </div>
  );
}