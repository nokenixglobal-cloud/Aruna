// ======================================================
// apps/web/shared/unit-features/product-configuration/components/ProductTypeRow.tsx
// ======================================================

"use client";

import {
  Pencil,
  Power,
  Tags,
  Trash2,
} from "lucide-react";

import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import { getIcon } from "@/constants/icons";
import IconWrapper from "@/components/ui/common/IconWrapper";
import type {
  ProductTypeConfiguration,
  ProductConfigurationMode,
} from "../types/ProductConfiguration.types";

// =====================================================
// TYPES
// =====================================================

type ProductTypeRowProps = {
  item: ProductTypeConfiguration;

  index: number;

  mode: ProductConfigurationMode;

  loading: boolean;

  onEdit: (
    item: ProductTypeConfiguration,
  ) => void;

  onDelete: (
    id: string,
  ) => void;

  onToggle: (
    id: string,
  ) => void;
};

// =====================================================
// COMPONENT
// =====================================================

export function ProductTypeRow({
  item,
  index,
  mode,
  loading,
  onEdit,
  onDelete,
  onToggle,
}: ProductTypeRowProps) {
  const isSystem = mode === "SYSTEM";

  const isCustom =
    item.is_custom === true;

  const isMaster =
    !isCustom &&
    item.master_product_type_id != null;

  const isActive =
    item.is_active ?? true;

  return (
    <div
      className="
        group
        border-b
        border-[var(--border-soft)]
        bg-transparent
        py-1.5
        transition-colors
        duration-200
        last:border-b-0
        hover:bg-[var(--surface-soft)]/40
      "
    >
      <div
        className="
          flex
          min-w-0
          items-center
          gap-1
        "
      >
        {/* =================================================
            ACTION MENU
        ================================================= */}

        <div className="shrink-0">
          <RowActionMenu
            actions={[
              {
                label: isActive
                  ? "Nonaktifkan"
                  : "Aktifkan",

                icon: <Power size={16} />,

                onClick: () => {
                  if (!loading) {
                    onToggle(
                      String(item.id),
                    );
                  }
                },
              },

              {
                label: "Edit",

                icon: <Pencil size={16} />,

                onClick: () => {
                  if (!loading) {
                    onEdit(item);
                  }
                },
              },

              {
                label: "Hapus",

                icon: <Trash2 size={16} />,

                danger: true,

                onClick: () => {
                  if (!loading) {
                    onDelete(
                      String(item.id),
                    );
                  }
                },
              },
            ]}
          />
        </div>

        {/* =================================================
            INDEX
        ================================================= */}

        <span
          className="
            w-7
            shrink-0
            text-center
            font-mono
            text-[9px]
            font-bold
            text-[var(--text-soft)]
          "
        >
          {index + 1}.
        </span>

        {/* =================================================
            TYPE ICON
        ================================================= */}

        <IconWrapper
          icon={getIcon(item.icon) ?? Tags}
          variant="primary"
          size={17}
        />

        {/* =================================================
            TYPE NAME + CODE + BADGE
        ================================================= */}

        <div className="min-w-0 flex-1">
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
                min-w-0
                truncate
                text-sm
                font-semibold
                text-[var(--fg)]
              "
              title={item.name}
            >
              {item.name}
            </span>

            {item.code && (
              <span
                className="
                  shrink-0
                  rounded-md
                  bg-[var(--surface-soft)]
                  px-1.5
                  py-0.5
                  font-mono
                  text-[8px]
                  text-[var(--text-soft)]
                "
              >
                {item.code}
              </span>
            )}

            {isSystem && (
              <span
                className="
                  shrink-0
                  rounded-full
                  bg-[var(--surface-soft)]
                  px-2
                  py-0.5
                  text-[8px]
                  font-bold
                  uppercase
                  tracking-wider
                  text-[var(--text-soft)]
                "
              >
                Master
              </span>
            )}

            {!isSystem && isMaster && (
              <span
                className="
                  shrink-0
                  rounded-full
                  bg-[var(--surface-soft)]
                  px-2
                  py-0.5
                  text-[8px]
                  font-bold
                  uppercase
                  tracking-wider
                  text-[var(--text-soft)]
                "
              >
                Master
              </span>
            )}

            {!isSystem && isCustom && (
              <span
                className="
                  shrink-0
                  rounded-full
                  bg-[var(--brand-primary-soft)]
                  px-2
                  py-0.5
                  text-[8px]
                  font-bold
                  uppercase
                  tracking-wider
                  text-[var(--brand-primary)]
                "
              >
                Custom
              </span>
            )}
          </div>
        </div>

        {/* =================================================
            DESCRIPTION
        ================================================= */}

        <div
          className="
            hidden
            min-w-0
            flex-1
            lg:block
          "
        >
          {item.description ? (
            <p
              className="
                truncate
                text-[10px]
                text-[var(--text-soft)]
              "
              title={item.description}
            >
              {item.description}
            </p>
          ) : (
            <span
              className="
                text-[10px]
                text-[var(--text-soft)]/50
              "
            >
              —
            </span>
          )}
        </div>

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
          <StatusPill active={isActive} />
        </div>
      </div>
    </div>
  );
}

