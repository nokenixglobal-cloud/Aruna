// ======================================================
// apps/web/shared/unit-features/product-configuration/components/ProductCategoryRow.tsx
// ======================================================

"use client";

import {
  Pencil,
  Plus,
  Power,
  Tags,
  Trash2,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import IconAction from "@/components/ui/buttons/IconAction";
import { getIcon } from "@/constants/icons";
import IconWrapper from "@/components/ui/common/IconWrapper";
import ProductTypeList from "./ProductTypeList";

import type {
  ProductCategoryConfigurationWithTypes,
  ProductConfigurationMode,
} from "../types/ProductConfiguration.types";

// =====================================================
// TYPES
// =====================================================

type ProductCategoryRowProps = {
  item: ProductCategoryConfigurationWithTypes;

  index: number;

  mode: ProductConfigurationMode;

  loading: boolean;

  open: boolean;

  onToggleCategory: () => void;

  onEdit: (
    item: ProductCategoryConfigurationWithTypes,
  ) => void;

  onDelete: (
    id: string,
  ) => void;

  onToggle: (
    id: string,
  ) => void;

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
};

// =====================================================
// COMPONENT
// =====================================================

export default function ProductCategoryRow({
  item,
  index,
  mode,
  loading,
  open,
  onToggleCategory,
  onEdit,
  onDelete,
  onToggle,
  onAddType,
  onEditType,
  onDeleteType,
  onToggleType,
}: ProductCategoryRowProps) {
  // ===================================================
  // NORMALIZED DATA
  // ===================================================

  const categoryId = String(item.id);

  const categoryName =
    item.name || "Kategori";

  const categoryCode =
    item.code;

  const categoryDescription =
    item.description;

  const isCustom =
    item.is_custom === true;

  const isMaster =
    !isCustom &&
    item.master_product_category_id != null;

  const isActive =
    item.is_active ?? true;

  const productTypes =
    item.product_types ?? [];

  const isSystem =
    mode === "SYSTEM";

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
          CATEGORY ROW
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
          onClick={onToggleCategory}
          aria-expanded={open}
          aria-label={
            open
              ? "Tutup kategori"
              : "Buka kategori"
          }
          disabled={loading}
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

        {/* ROW ACTION MENU */}

        <div className="shrink-0">
          <RowActionMenu
            actions={[
              {
                label: "Tambah",
                icon: <Plus size={16} />,
                onClick: () => {
                  if (!loading) {
                    onAddType(categoryId);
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
                label: isActive
                  ? "Nonaktifkan"
                  : "Aktifkan",
                icon: <Power size={16} />,
                onClick: () => {
                  if (!loading) {
                    onToggle(categoryId);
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

        {/* INDEX */}

        <span
          className="
            w-7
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

        {/* CATEGORY ICON */}

        <IconWrapper
          icon={getIcon(item.icon) ?? Tags}
          variant="primary"
          size={17}
        />

        {/* CATEGORY NAME */}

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

            {/* CODE */}

            {categoryCode && (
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
                {categoryCode}
              </span>
            )}

            {/* MASTER */}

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
                {isSystem ? "Master" : "Default"}
              </span>
            )}

            {/* CUSTOM */}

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
          {categoryDescription ? (
            <p
              className="
                truncate
                text-[10px]
                text-[var(--text-soft)]
              "
              title={categoryDescription}
            >
              {categoryDescription}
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

        {/* PRODUCT TYPE COUNT */}

        <div
          className="
            shrink-0
            text-right
          "
        >
          <span
            className="
              whitespace-nowrap
              text-[10px]
              font-medium
              text-[var(--text-soft)]
              sm:text-xs
            "
          >
            {productTypes.length}{" "}
            <span className="hidden sm:inline">
              Jenis Produk
            </span>

            <span className="sm:hidden">
              Jenis
            </span>
          </span>
        </div>
      </div>

      {/* =================================================
          PRODUCT TYPES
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
          <ProductTypeList
            categoryId={categoryId}
            categoryName={categoryName}
            data={productTypes}
            mode={mode}
            loading={loading}
            onEdit={(type) =>
              onEditType(
                categoryId,
                type.id,
              )
            }
            onDelete={(typeId) =>
              onDeleteType(
                categoryId,
                typeId,
              )
            }
            onToggle={(typeId) =>
              onToggleType(
                categoryId,
                typeId,
              )
            }
          />
        </div>
      )}
    </GlassCard>
  );
}