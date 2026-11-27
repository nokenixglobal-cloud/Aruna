// ======================================================
// apps/web/shared/unit-features/product-configuration/components/ProductConfigurationRow.tsx
// ======================================================

"use client";

import {
  Layers3,
  Pencil,
  Power,
  Trash2,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import IconAction from "@/components/ui/buttons/IconAction";

import ProductCategoryList from "./ProductCategoryList";

import type {
  ProductCategoryConfigurationWithTypes,
  ProductConfigurationMode,
} from "../types/ProductConfiguration.types";

// =====================================================
// TYPES
// =====================================================

type ProductConfigurationRowProps = {
  item: ProductCategoryConfigurationWithTypes;

  index: number;

  mode: ProductConfigurationMode;

  loading: boolean;

  open: boolean;

  onToggle: () => void;

  onEdit: (
    item: ProductCategoryConfigurationWithTypes,
  ) => void;

  onDelete: (
    id: string,
  ) => void;

  onToggleStatus: (
    id: string,
  ) => void;

  // ===================================================
  // CATEGORY
  // ===================================================

  openCategory: string | null;

  onToggleCategory: (
    id: string,
  ) => void;

  onAddCategory: () => void;

  onUseDefault: () => void;

  onEditCategory: (
    item: ProductCategoryConfigurationWithTypes,
  ) => void;

  onDeleteCategory: (
    id: string,
  ) => void;

  onToggleCategoryStatus: (
    id: string,
  ) => void;

  // ===================================================
  // TYPE
  // ===================================================

  onAddType: (
    categoryId: string,
  ) => void;

  onEditType: (
    categoryId: string,
    typeId: string,
  ) => void;

  onDeleteType: (
    categoryId: string,
    typeId: string,
  ) => void;

  onToggleType: (
    categoryId: string,
    typeId: string,
  ) => void;

  hasDefaultConfiguration?: boolean;
};

// =====================================================
// COMPONENT
// =====================================================

export default function ProductConfigurationRow({
  item,
  index,
  mode,
  loading,
  open,
  onToggle,
  onEdit,
  onDelete,
  onToggleStatus,
  openCategory,
  onToggleCategory,
  onAddCategory,
  onUseDefault,
  onEditCategory,
  onDeleteCategory,
  onToggleCategoryStatus,
  onAddType,
  onEditType,
  onDeleteType,
  onToggleType,
  hasDefaultConfiguration = false,
}: ProductConfigurationRowProps) {
  const categoryId = String(item.id);

  const categoryName =
    item.name || "Kategori";

  const isActive =
    item.is_active ?? true;

  const isCustom =
    item.is_custom === true;

  const isSystem =
    mode === "SYSTEM";

  const isMaster =
    !isCustom &&
    item.master_product_category_id != null;

  const productTypes =
    item.product_types ?? [];

  const totalTypes =
    productTypes.length;

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <GlassCard
      className="
        overflow-hidden
        border-[var(--border-soft)]
        bg-[var(--card)]
        p-0
        transition-all
        duration-200
        hover:border-[var(--primary)]/30
      "
    >
      {/* =================================================
          CONFIGURATION HEADER
      ================================================= */}

      <div
        className="
          flex
          min-w-0
          items-center
          gap-2
          px-3
          py-3
          sm:gap-3
          sm:px-4
          sm:py-3.5
        "
      >
        {/* EXPAND / COLLAPSE */}

        <button
          type="button"
          onClick={onToggle}
          disabled={loading}
          aria-expanded={open}
          aria-label={
            open
              ? "Tutup kategori"
              : "Buka kategori"
          }
          className="
            shrink-0
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          <IconAction
            variant={
              open
                ? "chevron-down"
                : "chevron-right"
            }
            size="md"
            interactive={false}
            className="
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              text-[var(--primary)]
              hover:border-[var(--primary)]/40
              hover:bg-[var(--brand-primary-soft)]
            "
          />
        </button>

        {/* INDEX */}

        <span
          className="
            w-5
            shrink-0
            text-center
            font-mono
            text-[10px]
            font-bold
            text-[var(--primary)]
          "
        >
          {index + 1}.
        </span>

        {/* ICON */}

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
            text-[var(--brand-primary)]
          "
        >
          <Layers3 size={17} />
        </div>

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
              gap-2
            "
          >
            <h3
              className="
                min-w-0
                truncate
                text-sm
                font-bold
                tracking-tight
                sm:text-base
              "
              title={categoryName}
            >
              {categoryName}
            </h3>

            {item.code && (
              <span
                className="
                  hidden
                  shrink-0
                  rounded-md
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-1.5
                  py-0.5
                  font-mono
                  text-[9px]
                  text-[var(--text-soft)]
                  md:inline-flex
                "
              >
                {item.code}
              </span>
            )}

            {isMaster && (
              <span
                className="
                  hidden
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
                  sm:inline-flex
                "
              >
                {isSystem
                  ? "Master"
                  : "Default"}
              </span>
            )}

            {isCustom && (
              <span
                className="
                  hidden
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
                  sm:inline-flex
                "
              >
                Custom
              </span>
            )}
          </div>
        </div>

        {/* DESCRIPTION */}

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
                text-[var(--text-soft)]/60
              "
            >
              —
            </span>
          )}
        </div>

        {/* STATUS */}

        <div
          className="
            hidden
            shrink-0
            sm:block
          "
        >
          <StatusPill active={isActive} />
        </div>

        {/* SUMMARY */}

        <div
          className="
            hidden
            shrink-0
            text-right
            sm:block
          "
        >
          <div
            className="
              text-[10px]
              font-medium
              text-[var(--text-soft)]
            "
          >
            1 kategori
          </div>

          <div
            className="
              mt-0.5
              text-[10px]
              font-medium
              text-[var(--text-soft)]
            "
          >
            {totalTypes} jenis produk
          </div>
        </div>

        {/* ACTION MENU */}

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
                    onToggleStatus(
                      categoryId,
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
                    onDelete(categoryId);
                  }
                },
              },
            ]}
          />
        </div>
      </div>

      {/* =================================================
          CATEGORY CONTENT
      ================================================= */}

      {open && (
        <div
          className="
            border-t
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]/30
            px-4
            pb-5
            pt-4
            sm:px-5
          "
        >
          <ProductCategoryList
            data={[item]}
            mode={mode}
            emptyTitle="Belum ada kategori"
            emptyDescription="Tambahkan kategori produk ke dalam konfigurasi."
            loading={loading}
            hasDefaultConfiguration={
              hasDefaultConfiguration
            }
            onAdd={onAddCategory}
            onUseDefault={onUseDefault}
            onEdit={onEditCategory}
            onDelete={onDeleteCategory}
            onToggle={
              onToggleCategoryStatus
            }
            openCategory={openCategory}
            onToggleCategory={
              onToggleCategory
            }
            onAddType={onAddType}
            onEditType={onEditType}
            onDeleteType={onDeleteType}
            onToggleType={onToggleType}
          />
        </div>
      )}
    </GlassCard>
  );
}

