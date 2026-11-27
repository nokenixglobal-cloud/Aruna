//===============================================================================
// apps\web\shared\unit-features\assembled-products\form\AssembledProductBasicForm.tsx
//===============================================================================

"use client";

import {
  Boxes,
  Factory,
  Layers3,
  Package,
  Settings2,
  Tag,
  Wrench,
} from "lucide-react";

import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import GlassCard from "@/components/ui/cards/GlassCard";
import IconWrapper from "@/components/ui/common/IconWrapper";

/* ============================================================
   TYPES
============================================================ */

type SelectItem = {
  value: string;
  label: string;
  categoryId?: string | null;
};

export type ProductUnit = {
  id: string;
  name: string;
  symbol?: string | null;
};

export type AssembledProductBasicFormProps = {
  categories: SelectItem[];
  productTypes: SelectItem[];
  brands: SelectItem[];
  productUnits: ProductUnit[];

  categoryId: string;
  productTypeId: string;
  brandId: string;

  name: string;
  productionType: string;
  baseUnit: string | undefined;

  masterLoading: boolean;

  onCategoryChange: (
    value: string,
  ) => void;

  onProductTypeChange: (
    value: string,
  ) => void;

  onBrandChange: (
    value: string,
  ) => void;

  onNameChange: (
    value: string,
  ) => void;

  onProductionTypeChange: (
    value: string,
  ) => void;

  onBaseUnitChange: (
    value: string,
  ) => void;
};

/* ============================================================
   COMPONENT
============================================================ */

export default function AssembledProductBasicForm({
  categories,
  productTypes,
  brands,
  productUnits,

  categoryId,
  productTypeId,
  brandId,

  name,
  productionType,
  baseUnit,

  masterLoading,

  onCategoryChange,
  onProductTypeChange,
  onBrandChange,
  onNameChange,
  onProductionTypeChange,
  onBaseUnitChange,
}: AssembledProductBasicFormProps) {
  return (
    <>
      {/* ============================================================
          KATEGORI & JENIS
      ============================================================ */}

      <GlassCard
        className="
          overflow-hidden
          rounded-3xl
          p-6
          md:p-8
        "
      >
        <div className="space-y-6">
          <SectionTitle
            icon={Tag}
            title="Kategori & Jenis"
            variant="primary"
          />

          <div className="grid gap-5 md:grid-cols-3">
            {/* ======================================================
                KATEGORI
            ====================================================== */}

            <SearchableSelect
              label="Kategori"
              items={categories}
              value={categoryId}
              placeholder="Pilih kategori produk..."
              icon={<Tag size={17} />}
              onChange={(value) =>
                onCategoryChange(
                  value as string,
                )
              }
            />

            {/* ======================================================
                JENIS PRODUK
            ====================================================== */}

            <SearchableSelect
              label="Jenis Jasa / Produk"
              items={productTypes
                .filter(
                  (item) =>
                    !item.categoryId ||
                    item.categoryId === categoryId,
                )}
              value={productTypeId}
              placeholder={
                categoryId
                  ? "Pilih jenis jasa / produk..."
                  : "Pilih kategori terlebih dahulu..."
              }
              icon={<Layers3 size={17} />}
              disabled={
                !categoryId ||
                masterLoading
              }
              onChange={(value) =>
                onProductTypeChange(
                  value as string,
                )
              }
            />

            <SearchableSelect
              label="Brand"
              items={brands}
              value={brandId}
              placeholder="Pilih brand..."
              icon={<Tag size={17} />}
              disabled={masterLoading}
              onChange={(value) =>
                onBrandChange(value as string)
              }
            />
          </div>
        </div>
      </GlassCard>

      {/* ============================================================
          IDENTITAS RAKITAN
      ============================================================ */}

      <GlassCard
        className="
          overflow-hidden
          rounded-3xl
          p-6
          md:p-8
        "
      >
        <div className="space-y-6">
          <SectionTitle
            icon={Settings2}
            title="Identitas Rakitan"
            variant="primary"
          />

          {/* ========================================================
              INFO RAKITAN
          ======================================================== */}

          <div
            className="
              overflow-hidden
              rounded-2xl
              border
              border-[var(--brand-primary-soft)]
              bg-[var(--brand-primary-soft)]
              p-5
            "
          >
            <div className="flex items-start gap-3">
              <IconWrapper
                icon={Wrench}
                variant="primary"
                size={18}
              />

              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--fg)]">
                  Produk Rakitan / Custom Production
                </p>

                <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                  Digunakan sebagai template jasa produksi.
                  Bahan, biaya, dan harga dapat dihitung
                  berdasarkan struktur rakitan.
                </p>
              </div>
            </div>
          </div>

          {/* ========================================================
              FORM RAKITAN
          ======================================================== */}

          <div className="grid gap-5 md:grid-cols-3">
            {/* ======================================================
                NAMA PRODUK
            ====================================================== */}

            <TextInput
              label="Nama Produk Rakitan"
              value={name}
              placeholder="Masukkan nama produk rakitan..."
              icon={<Package size={17} />}
              onChange={(value) =>
                onNameChange(
                  String(value),
                )
              }
            />

            {/* ======================================================
                TIPE PRODUKSI
            ====================================================== */}

            <SearchableSelect
              label="Tipe Produksi"
              items={[
                {
                  label: "Custom / Pesanan",
                  value: "custom",
                },
                {
                  label: "Semi Custom",
                  value: "semi_custom",
                },
                {
                  label: "Produksi Massal",
                  value: "mass_production",
                },
              ]}
              value={productionType}
              placeholder="Pilih tipe produksi..."
              icon={<Factory size={17} />}
              onChange={(value) =>
                onProductionTypeChange(
                  value as string,
                )
              }
            />

            {/* ======================================================
                SATUAN DASAR
            ====================================================== */}

            <SearchableSelect
              label="Satuan Dasar Output"
              items={productUnits.map(
                (unit) => ({
                  value: unit.id,
                  label: `${unit.name}${
                    unit.symbol
                      ? ` (${unit.symbol})`
                      : ""
                  }`,
                }),
              )}
              value={baseUnit}
              placeholder="Pilih satuan dasar output..."
              icon={<Boxes size={17} />}
              onChange={(value) =>
                onBaseUnitChange(
                  value as string,
                )
              }
            />
          </div>
        </div>
      </GlassCard>
    </>
  );
}

/* ============================================================
   SECTION TITLE
============================================================ */

function SectionTitle({
  icon,
  title,
  variant = "primary",
}: {
  icon: typeof Tag;
  title: string;
  variant?:
    | "primary"
    | "secondary"
    | "accent";
}) {
  return (
    <div className="flex items-center gap-3">
      <IconWrapper
        icon={icon}
        variant={variant}
        size={17}
        className="h-9 w-9 rounded-xl"
      />

      <h2 className="text-base font-semibold text-[var(--fg)]">
        {title}
      </h2>
    </div>
  );
}
