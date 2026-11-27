//====================================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\components\BudgetAddCategory.tsx
//====================================================================================

"use client";

import { Plus } from "lucide-react";

import SearchableSelect from "@/components/ui/forms/SearchableSelect";

/* =====================================================
   TYPES
===================================================== */

export interface BudgetCategoryOption {
  id: string;
  name: string;
}

interface BudgetAddCategoryProps {
  categories: BudgetCategoryOption[];
  usedCategoryIds?: string[];
  onAdd?: (
    categoryId: string,
  ) => void;
  disabled?: boolean;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function BudgetAddCategory({
  categories,
  usedCategoryIds = [],
  onAdd,
  disabled = false,
}: BudgetAddCategoryProps) {
  const availableCategories =
    categories.filter(
      (category) =>
        !usedCategoryIds.includes(
          category.id,
        ),
    );

  if (availableCategories.length === 0) {
    return null;
  }

  return (
    <div
      className="
        rounded-2xl
        border
        border-dashed
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        p-4
      "
    >
      <SearchableSelect
        label="Tambah Kategori"
        value=""
        onChange={(value) => {
          const categoryId =
            Array.isArray(value)
              ? String(value[0] ?? "")
              : String(value);

          if (!categoryId) {
            return;
          }

          onAdd?.(categoryId);
        }}
        disabled={disabled}
        options={availableCategories.map(
          (category) => ({
            label: category.name,
            value: category.id,
          }),
        )}
      />

      <div
        className="
          mt-2
          flex
          items-center
          gap-1.5
          text-[10px]
          text-[var(--text-soft)]
        "
      >
        <Plus size={12} />

        <span>
          Pilih kategori pengeluaran
          yang ingin ditambahkan.
        </span>
      </div>
    </div>
  );
}