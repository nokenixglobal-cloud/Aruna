// ======================================================
// apps/web/shared/unit-features/product-configuration/components/ProductCategoryList.tsx
// ======================================================

"use client";

import {
  Plus,
  Sparkles,
  Tags,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import EmptyState from "@/components/ui/common/EmptyState";

import ProductCategoryRow from "./ProductCategoryRow";

import type {
  ProductCategoryConfigurationWithTypes,
  ProductConfigurationMode,
} from "../types/ProductConfiguration.types";

// =====================================================
// TYPES
// =====================================================

type ProductCategoryListProps = {
  data: ProductCategoryConfigurationWithTypes[];

  mode: ProductConfigurationMode;

  emptyTitle: string;
  emptyDescription: string;

  loading: boolean;

  hasDefaultConfiguration?: boolean;

  onAdd: () => void;
  onUseDefault: () => void;

  onEdit: (
    item: ProductCategoryConfigurationWithTypes,
  ) => void;

  onDelete: (
    id: string,
  ) => void;

  onToggle: (
    id: string,
  ) => void;

  openCategory: string | null;

  onToggleCategory: (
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

export default function ProductCategoryList({
  data,
  mode,
  emptyTitle,
  emptyDescription,
  loading,
  hasDefaultConfiguration = false,
  onAdd,
  onUseDefault,
  onEdit,
  onDelete,
  onToggle,
  openCategory,
  onToggleCategory,
  onAddType,
  onEditType,
  onDeleteType,
  onToggleType,
}: ProductCategoryListProps) {
  const isSystem = mode === "SYSTEM";
  const isTenant = mode === "TENANT";
  const isUnit = mode === "UNIT";

  // ===================================================
  // ACTION STATE
  // ===================================================

  const showDefaultButton =
    !isSystem &&
    !hasDefaultConfiguration;

  const canAdd = !loading;

  // ===================================================
  // COPY
  // ===================================================

  const infoTitle = isSystem
    ? "Kelola kategori master"
    : isTenant
      ? hasDefaultConfiguration
        ? "Konfigurasi tenant aktif"
        : "Default sistem belum digunakan"
      : isUnit
        ? hasDefaultConfiguration
          ? "Konfigurasi unit aktif"
          : "Default sistem belum digunakan"
        : "Kelola kategori produk";

  const infoDescription = isSystem
    ? "Tambahkan kategori master untuk digunakan sebagai referensi konfigurasi."
    : isTenant
      ? hasDefaultConfiguration
        ? "Anda tetap dapat menambahkan kategori custom untuk tenant."
        : "Gunakan default sistem atau tambahkan kategori custom tenant."
      : isUnit
        ? hasDefaultConfiguration
          ? "Anda tetap dapat menambahkan kategori custom untuk company unit."
          : "Gunakan default sistem atau tambahkan kategori custom unit."
        : "Tambahkan kategori produk sesuai kebutuhan.";

  const defaultLabel = isTenant
    ? "Default Tenant"
    : isUnit
      ? "Default"
      : "Default";

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <div className="space-y-3">

      {/* =================================================
          CATEGORY LIST
      ================================================= */}

      {data.length === 0 ? (
        <GlassCard
          className="
            overflow-hidden
            border-[var(--border-soft)]
            bg-[var(--card)]
          "
        >
          <EmptyState
            variant="compact"
            className="py-8"
            icon={
              <div
                className="
                  relative
                  flex
                  h-12
                  w-12
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  shadow-sm
                "
              >
                <span
                  className="
                    pointer-events-none
                    absolute
                    inset-0
                    rounded-2xl
                    bg-[var(--brand-primary-soft)]
                    opacity-30
                    blur-xl
                  "
                />

                <Tags
                  size={23}
                  strokeWidth={1.5}
                  className="
                    relative
                    z-10
                    text-[var(--primary)]
                  "
                />
              </div>
            }
            title={emptyTitle}
            description={emptyDescription}
          />
        </GlassCard>
      ) : (
        data.map((item, index) => {
          const categoryId = String(item.id);

          return (
            <ProductCategoryRow
              key={categoryId}
              item={item}
              index={index}
              mode={mode}
              loading={loading}
              open={
                openCategory === categoryId
              }
              onToggleCategory={() =>
                onToggleCategory(
                  categoryId,
                )
              }
              onEdit={onEdit}
              onDelete={onDelete}
              onToggle={onToggle}
              onAddType={onAddType}
              onEditType={onEditType}
              onDeleteType={onDeleteType}
              onToggleType={onToggleType}
            />
          );
        })
      )}
      {/* =================================================
          STICKY ACTION CARD
      ================================================= */}

      <StickyActionCard
        icon={
          <Sparkles
            size={16}
            strokeWidth={1.8}
          />
        }
        title={infoTitle}
        description={infoDescription}
        action={
          <>
            {showDefaultButton && (
              <ActionButton
                variant="outline"
                className="
                  min-w-[120px]
                  justify-center
                "
                onClick={onUseDefault}
                disabled={loading}
                size="sm"
              >
                {loading
                  ? "Memproses..."
                  : defaultLabel}
              </ActionButton>
            )}

            <ActionButton
              icon={Plus}
              onClick={onAdd}
              disabled={!canAdd}
              size="sm"
            >
              Tambah Kategori
            </ActionButton>
          </>
        }
      />
    </div>
  );
}