// ======================================================
// apps/web/shared/unit-features/product-configuration/components/ProductConfigurationList.tsx
// ======================================================

"use client";

import ProductCategoryList from "./ProductCategoryList";

import type {
  ProductCategoryConfigurationWithTypes,
  ProductConfigurationMode,
} from "../types/ProductConfiguration.types";

// =====================================================
// TYPES
// =====================================================

type ProductConfigurationListProps = {
  categories:
    ProductCategoryConfigurationWithTypes[];

  mode: ProductConfigurationMode;

  loading: boolean;

  emptyTitle: string;

  emptyDescription: string;

  hasDefaultConfiguration?: boolean;

  // ===================================================
  // CATEGORY
  // ===================================================

  onAddCategory: () => void;

  onUseDefault: () => void;

  onEditCategory: (
    item: ProductCategoryConfigurationWithTypes,
  ) => void;

  onDeleteCategory: (
    id: string,
  ) => void;

  onToggleCategory: (
    id: string,
  ) => void;

  openCategory: string | null;

  onToggleCategoryOpen: (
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
};

// =====================================================
// COMPONENT
// =====================================================

export default function ProductConfigurationList({
  categories,
  mode,
  loading,
  emptyTitle,
  emptyDescription,
  hasDefaultConfiguration = false,
  onAddCategory,
  onUseDefault,
  onEditCategory,
  onDeleteCategory,
  onToggleCategory,
  openCategory,
  onToggleCategoryOpen,
  onAddType,
  onEditType,
  onDeleteType,
  onToggleType,
}: ProductConfigurationListProps) {
  return (
    <ProductCategoryList
      data={categories}
      mode={mode}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      loading={loading}
      hasDefaultConfiguration={
        hasDefaultConfiguration
      }
      onAdd={onAddCategory}
      onUseDefault={onUseDefault}
      onEdit={onEditCategory}
      onDelete={onDeleteCategory}
      onToggle={onToggleCategory}
      openCategory={openCategory}
      onToggleCategory={
        onToggleCategoryOpen
      }
      onAddType={onAddType}
      onEditType={onEditType}
      onDeleteType={onDeleteType}
      onToggleType={onToggleType}
    />
  );
}