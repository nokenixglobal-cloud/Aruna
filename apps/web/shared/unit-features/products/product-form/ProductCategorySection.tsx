//===============================================================================
// apps\web\shared\unit-features\products\product-form\ProductCategorySection.tsx
//===============================================================================

"use client";

import { BadgeCheck, Tag } from "lucide-react";

import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import { getIcon } from "@/constants/icons";

import type {
  Category,
  SelectOption,
} from "../products-create/types/productCreate.types";

type ProductCategorySectionProps = {
  categories: Category[];
  productTypes: SelectOption[];

  categoryId: string;
  productTypeId: string;
  condition: "baru" | "bekas" | "rekondisi";

  onCategoryChange: (categoryId: string) => void;
  onProductTypeChange: (productTypeId: string) => void;
  onConditionChange: (condition: "baru" | "bekas" | "rekondisi") => void;

  /**
   * Preview mode:
   * true  = hanya menampilkan data
   * false = mode form/edit
   */
  readOnly?: boolean;
};

export default function ProductCategorySection({
  categories,
  productTypes,

  categoryId,
  productTypeId,
  condition,

  onCategoryChange,
  onProductTypeChange,
  onConditionChange,

  readOnly = false,
}: ProductCategorySectionProps) {
  const categoryOptions: SelectOption[] =
    categories.map(
      (category) => ({
        value: category.id,
        label: category.name,
        icon: getIcon(category.icon),
      }),
    );

  const productTypeOptions: SelectOption[] =
    productTypes.map(
      (type) => ({
        value: type.value,
        label: type.label,
        icon:
          typeof type.icon === "string"
            ? getIcon(type.icon)
            : type.icon,
      }),
    );
  const conditionOptions: SelectOption[] = [
    { value: "baru", label: "Baru" },
    { value: "bekas", label: "Bekas" },
    { value: "rekondisi", label: "Rekondisi" },
  ];

  const selectedCategory =
    categoryOptions.find(
      (option) =>
        option.value === categoryId,
    );

  const selectedProductType =
    productTypeOptions.find(
      (option) =>
        option.value === productTypeId,
    );
  const selectedCondition = conditionOptions.find((option) => option.value === condition);

  return (
    <Section
      eyebrow="01"
      icon={<Tag size={18} />}
      title="Kategori & Jenis"
      description="Tentukan klasifikasi utama produk agar struktur katalog tetap konsisten."
    >
      {readOnly ? (
        <div className="grid gap-5 md:grid-cols-3">
          <PreviewField
            label="Kategori"
            value={
              selectedCategory?.label ??
              categoryId
            }
          />
          <PreviewField
            label="Jenis Produk"
            value={
              selectedProductType?.label ??
              productTypeId
            }
          />
          <PreviewField label="Kondisi" value={selectedCondition?.label ?? condition} />
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-3">
          <SearchableSelect
            label="Kategori"
            items={categoryOptions}
            value={categoryId}
            placeholder="Pilih kategori"
            multiple={false}
            onChange={(value) => {
              onCategoryChange(
                String(value ?? ""),
              );
            }}
          />
          <SearchableSelect
            label="Jenis Produk"
            items={productTypeOptions}
            value={productTypeId}
            disabled={!categoryId}
            placeholder={
              categoryId
                ? "Pilih jenis produk"
                : "Pilih kategori terlebih dahulu"
            }
            multiple={false}
            onChange={(value) => {
              onProductTypeChange(
                String(value ?? ""),
              );
            }}
          />
          <SearchableSelect
            label="Kondisi"
            items={conditionOptions}
            value={condition}
            placeholder="Pilih kondisi"
            icon={<BadgeCheck size={17} />}
            multiple={false}
            onChange={(value) => onConditionChange(String(value ?? "baru") as "baru" | "bekas" | "rekondisi")}
          />
        </div>
      )}
    </Section>
  );
}

/* ===================================================
   PREVIEW FIELD
=================================================== */

function PreviewField({
  label,
  value,
}: {
  label: string;
  value?: unknown;
}) {
  const displayValue =
    value === undefined ||
    value === null ||
    value === ""
      ? "-"
      : String(value);

  return (
    <div>
      <p
        className="
          mb-1.5
          text-[11px]
          font-medium
          text-[var(--text-soft)]
        "
      >
        {label}
      </p>

      <div
        className="
          flex
          min-h-11
          items-center
          rounded-xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          px-3.5
          py-3
          text-sm
          text-[var(--fg)]
        "
      >
        {displayValue}
      </div>
    </div>
  );
}

/* ===================================================
   SECTION
=================================================== */

function Section({
  eyebrow,
  icon,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  icon?: React.ReactNode;
  title?: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="
        overflow-hidden
        rounded-3xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface)]
        shadow-[0_8px_30px_rgba(15,23,42,0.035)]
        backdrop-blur-xl
      "
    >
      <div className="p-6 md:p-7">
        {(title || description) && (
          <div className="mb-7 flex items-start gap-4">
            {icon && (
              <div
                className="
                  flex
                  h-10
                  w-10
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-[var(--brand-primary-soft)]
                  bg-[var(--brand-primary-soft)]
                  text-[var(--brand-primary)]
                "
              >
                {icon}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                {eyebrow && (
                  <span
                    className="
                      text-[10px]
                      font-bold
                      tracking-[0.12em]
                      text-[var(--brand-primary)]
                    "
                  >
                    {eyebrow}
                  </span>
                )}

                <h2 className="text-base font-semibold text-[var(--fg)]">
                  {title}
                </h2>
              </div>

              {description && (
                <p className="mt-1 max-w-3xl text-xs leading-5 text-[var(--text-soft)]">
                  {description}
                </p>
              )}
            </div>
          </div>
        )}

        {children}
      </div>
    </div>
  );
}
