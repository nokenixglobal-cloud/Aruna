//====================================================================
// apps\web\shared\unit-features\showcase\components\ShowcaseRow.tsx
//====================================================================

"use client";

import {
  FileText,
  Pencil,
  Store,
  Trash2,
  Warehouse as WarehouseIcon,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";

import type {
  Showcase,
  ShowcaseMode,
  ShowcaseWarehouseOption,
} from "../types/Showcases.types";

import {
  getWarehouseLabel,
} from "../utils/showcases.utils";

// =====================================================
// TYPES
// =====================================================

type ShowcaseRowProps = {
  mode: ShowcaseMode;

  item: Showcase;

  index: number;

  warehouses: ShowcaseWarehouseOption[];

  onEdit: (
    item: Showcase,
  ) => void;

  onDelete: (
    id: string,
  ) => void;

  onToggle?: (
    id: string,
  ) => void;
};

// =====================================================
// COMPONENT
// =====================================================

export default function ShowcaseRow({
  mode,
  item,
  index,
  warehouses,
  onEdit,
  onDelete,
  onToggle,
}: ShowcaseRowProps) {
  const isActive =
    item.is_active !== false;

  const warehouse =
    getWarehouseLabel(
      item.warehouse_id,
      warehouses,
    );

  return (
    <GlassCard
      className="
        group
        relative
        overflow-hidden
        border-[var(--border-soft)]
        bg-[var(--card)]
        p-0
        transition-all
        duration-200
        hover:border-[var(--primary)]/25
        hover:shadow-[0_8px_28px_rgba(0,0,0,0.05)]
      "
    >
      {/* =================================================
          STATUS ACCENT
      ================================================= */}

      <div
        className={`
          absolute
          inset-y-0
          left-0
          w-0.5
          ${
            isActive
              ? "bg-[var(--success)]"
              : "bg-[var(--text-soft)]/30"
          }
        `}
      />

      <div
        className="
          px-3
          py-3
          sm:px-4
          sm:py-3.5
        "
      >
        <div
          className="
            flex
            min-w-0
            items-center
            gap-2
            sm:gap-3
          "
        >
          {/* =================================================
              ACTION
          ================================================= */}

          <div className="shrink-0">
            <RowActionMenu
              actions={[
                {
                  label: "Edit",
                  icon: (
                    <Pencil size={16} />
                  ),
                  onClick: () =>
                    onEdit(item),
                },

                ...(onToggle
                  ? [
                      {
                        label: isActive
                          ? "Nonaktifkan"
                          : "Aktifkan",

                        icon: (
                          <span
                            className={`
                              h-2.5
                              w-2.5
                              rounded-full
                              ${
                                isActive
                                  ? "bg-[var(--success)]"
                                  : "bg-[var(--text-soft)]"
                              }
                            `}
                          />
                        ),

                        onClick: () =>
                          onToggle(
                            item.id,
                          ),
                      },
                    ]
                  : []),

                {
                  label: "Hapus",
                  icon: (
                    <Trash2 size={16} />
                  ),
                  danger: true,
                  onClick: () =>
                    onDelete(item.id),
                },
              ]}
            />
          </div>

          {/* =================================================
              SHOWCASE
          ================================================= */}

          <div
            className="
              flex
              min-w-0
              flex-1
              items-center
              gap-2.5
              sm:gap-3
            "
          >
            {/* SHOWCASE ICON */}

            <div
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-[var(--brand-primary-soft)]
                text-[var(--primary)]
              "
            >
              <Store
                size={18}
                strokeWidth={1.8}
              />
            </div>

            <div
              className="
                min-w-0
                flex-1
              "
            >
              {/* NAME */}

              <div
                className="
                  flex
                  min-w-0
                  items-center
                  gap-2
                "
              >
                <span
                  className="
                    shrink-0
                    font-mono
                    text-[11px]
                    font-bold
                    text-[var(--primary)]
                  "
                >
                  {index + 1}.
                </span>

                <h3
                  className="
                    min-w-0
                    truncate
                    text-sm
                    font-bold
                    tracking-tight
                    text-[var(--fg)]
                  "
                  title={item.nama}
                >
                  {item.nama}
                </h3>
              </div>

              {/* WAREHOUSE + DESCRIPTION */}

              <div
                className="
                  mt-1
                  flex
                  min-w-0
                  items-center
                  gap-2
                "
              >
                {/* WAREHOUSE */}

                <div
                  className="
                    flex
                    min-w-0
                    items-center
                    gap-1
                  "
                >
                  <WarehouseIcon
                    size={11}
                    className="
                      shrink-0
                      text-[var(--text-soft)]
                    "
                  />

                  <span
                    className="
                      truncate
                      text-[11px]
                      text-[var(--text-soft)]
                    "
                    title={warehouse}
                  >
                    {warehouse}
                  </span>
                </div>

                {/* SEPARATOR */}

                <span
                  className="
                    shrink-0
                    text-[var(--text-soft)]/40
                  "
                >
                  |
                </span>

                {/* DESCRIPTION */}

                <div
                  className="
                    flex
                    min-w-0
                    items-center
                    gap-1
                  "
                >
                  <FileText
                    size={11}
                    className="
                      shrink-0
                      text-[var(--text-soft)]
                    "
                  />

                  <span
                    className="
                      truncate
                      text-[10px]
                      text-[var(--text-soft)]
                      sm:text-[11px]
                    "
                    title={
                      item.description ||
                      "Keterangan belum diisi"
                    }
                  >
                    {item.description ||
                      "Keterangan belum diisi"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* =================================================
              SORT ORDER
          ================================================= */}

          <InfoValue
            icon={
              <Store
                size={15}
                strokeWidth={1.8}
              />
            }
            label="Urutan"
            value={String(
              item.sort_order ?? 0,
            )}
          />

          {/* =================================================
              WAREHOUSE
          ================================================= */}

          <InfoValue
            icon={
              <WarehouseIcon
                size={15}
                strokeWidth={1.8}
              />
            }
            label="Gudang"
            value={warehouse}
          />

          {/* =================================================
              STATUS
          ================================================= */}

          <div
            className="
              hidden
              shrink-0
              sm:block
            "
          >
            <StatusPill
              active={isActive}
              size="sm"
            />
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

// =====================================================
// INFO VALUE
// =====================================================

function InfoValue({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div
      className="
        hidden
        min-w-[110px]
        shrink-0
        border-l
        border-[var(--border-soft)]
        pl-4
        md:block
        xl:min-w-[120px]
        xl:pl-5
      "
    >
      <p
        className="
          text-[9px]
          font-medium
          uppercase
          tracking-wide
          text-[var(--text-soft)]
        "
      >
        {label}
      </p>

      <div
        className="
          mt-1.5
          flex
          items-center
          gap-2
        "
      >
        <span
          className="
            shrink-0
            text-[var(--primary)]
          "
        >
          {icon}
        </span>

        <span
          className="
            truncate
            text-xs
            font-semibold
            text-[var(--fg)]
          "
          title={value}
        >
          {value}
        </span>
      </div>
    </div>
  );
}