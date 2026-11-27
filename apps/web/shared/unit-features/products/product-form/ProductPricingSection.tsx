//==============================================================================
// apps\web\shared\unit-features\products\product-form\ProductPricingSection.tsx
//==============================================================================

"use client";

import {
  Banknote,
  Boxes,
  PackageOpen,
  Ruler,
  ShoppingBag,
  Scale,
  Warehouse,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import ProductFlashSaleSection from "./ProductFlashSaleSection";

import type {
  ProductUnit,
  SelectOption,
} from "../products-create/types/productCreate.types";

/* ======================================================
   TYPES
====================================================== */

type ProductPricingSectionProps = {
  baseUnit?: string;
  weight: number | string;

  costPrice: number | string;
  price: number | string;

  stock: number | string;
  minStock: number | string;

  warehouseId?: string;
  warehouseOptions: SelectOption[];

  showcaseId?: string;
  showcaseOptions: SelectOption[];

  productUnits: ProductUnit[];

  useMultiUnit: boolean;
  useFlashSale: boolean;
  salePrice: number | string;
  saleStartsAt: string;
  saleEndsAt: string;

  selectedWarehouse?: SelectOption;

  onBaseUnitChange: (value: string) => void;
  onWeightChange: (value: string) => void;

  onCostPriceChange: (value: string) => void;
  onPriceChange: (value: string) => void;

  onStockChange: (value: string) => void;
  onMinStockChange: (value: string) => void;

  onWarehouseChange: (value: string) => void;
  onShowcaseChange: (value: string) => void;
  onMultiUnitChange: (enabled: boolean) => void;
  onFlashSaleChange: (enabled: boolean) => void;
  onSalePriceChange: (value: string) => void;
  onSaleStartsAtChange: (value: string) => void;
  onSaleEndsAtChange: (value: string) => void;

  readOnly?: boolean;
};

/* ======================================================
   COMPONENT
====================================================== */

export default function ProductPricingSection({
  baseUnit,
  weight,

  costPrice,
  price,

  stock,
  minStock,

  warehouseId,
  warehouseOptions,

  showcaseId,
  showcaseOptions,

  productUnits,

  useMultiUnit,
  useFlashSale,
  salePrice,
  saleStartsAt,
  saleEndsAt,

  selectedWarehouse,

  onBaseUnitChange,
  onWeightChange,

  onCostPriceChange,
  onPriceChange,

  onStockChange,
  onMinStockChange,

  onWarehouseChange,
  onShowcaseChange,
  onMultiUnitChange,
  onFlashSaleChange,
  onSalePriceChange,
  onSaleStartsAtChange,
  onSaleEndsAtChange,

  readOnly = false,
}: ProductPricingSectionProps) {
  const unitOptions: SelectOption[] =
    (productUnits ?? []).map((unit) => ({
      value: String(unit.id),
      label: unit.name,
    }));

  const selectedUnit =
    (productUnits ?? []).find(
      (unit) =>
        String(unit.id) ===
        String(baseUnit ?? "")
    );

  return (
    <Section
      eyebrow="03"
      icon={<ShoppingBag size={18} />}
      title="Harga & Stok Produk"
      description="Atur satuan dasar, berat, harga, persediaan, gudang, dan konfigurasi penjualan produk."
    >
      <GlassCard
        mode="soft"
        className="
          overflow-hidden
          rounded-3xl
          border-amber-200/80
          bg-gradient-to-br
          from-amber-50/60
          via-orange-50/20
          to-[var(--surface)]
          p-0
        "
      >

          {/* ==================================================
              SATUAN & HARGA
          ================================================== */}

          <div className="mt-7">
            <div className="grid gap-5 md:grid-cols-3">

              {readOnly ? (
                <>
                  <PreviewField
                    label="Satuan Dasar"
                    value={
                      selectedUnit?.name ??
                      "-"
                    }
                    icon={
                      <Ruler size={16} />
                    }
                  />

                  <PreviewField
                    label="Berat per satuan dasar"
                    value={`${weight || "0"} kg`}
                    icon={<Scale size={16} />}
                  />

                  <PreviewField
                    label="Harga Modal"
                    value={formatThousands(
                      costPrice
                    )}
                    icon={
                      <Banknote size={16} />
                    }
                    align="right"
                  />

                </>
              ) : (
                <>
                  <SearchableSelect
                    label="Satuan Dasar"
                    items={unitOptions}
                    value={
                      baseUnit ?? ""
                    }
                    multiple={false}
                    placeholder="Pilih satuan dasar"
                    icon={
                      <Ruler size={17} />
                    }
                    onChange={(value) =>
                      onBaseUnitChange(
                        String(value)
                      )
                    }
                  />

                  <TextInput
                    label="Berat per satuan dasar (kg)"
                    value={weight}
                    placeholder="Contoh: 0.10"
                    format="decimal2"
                    inputMode="decimal"
                    iconLeft={<Scale size={17} />}
                    className="text-right"
                    helperText="Gunakan titik untuk desimal, misalnya 0.1 kg per pcs."
                    onChange={(value) => onWeightChange(String(value))}
                  />

                  <TextInput
                    label="Harga Modal"
                    value={costPrice}
                    placeholder="Contoh: 150.000"
                    format="thousand"
                    inputMode="numeric"
                    iconLeft={
                      <Banknote size={17} />
                    }
                    className="text-right"
                    onChange={(value) =>
                      onCostPriceChange(
                        String(value)
                      )
                    }
                  />

                </>
              )}

            </div>
          </div>

          {/* ==================================================
              PERSEDIAAN
          ================================================== */}

          <div className="mt-7">
            <div className="grid gap-5 md:grid-cols-3">

              {readOnly ? (
                <>
                  <PreviewField
                    label="Stok Awal"
                    value={formatThousands(
                      stock
                    )}
                    icon={
                      <Boxes size={16} />
                    }
                    align="right"
                  />

                  <PreviewField
                    label="Stok Minimal"
                    value={formatThousands(
                      minStock
                    )}
                    icon={
                      <PackageOpen
                        size={16}
                      />
                    }
                    align="right"
                  />

                  <PreviewField
                    label="Harga Jual"
                    value={formatThousands(price)}
                    icon={<Banknote size={16} />}
                    align="right"
                  />

                </>
              ) : (
                <>
                  <TextInput
                    label="Stok Awal"
                    value={stock}
                    placeholder="Contoh: 100.00"
                    format="decimal2"
                    inputMode="decimal"
                    iconLeft={
                      <Boxes size={17} />
                    }
                    className="text-right"
                    onChange={(value) =>
                      onStockChange(
                        String(value)
                      )
                    }
                  />

                  <TextInput
                    label="Stok Minimal"
                    value={minStock}
                    placeholder="Contoh: 10.00"
                    format="decimal2"
                    inputMode="decimal"
                    iconLeft={
                      <PackageOpen
                        size={17}
                      />
                    }
                    className="text-right"
                    onChange={(value) =>
                      onMinStockChange(
                        String(value)
                      )
                    }
                  />

                  <TextInput
                    label="Harga Jual"
                    value={price}
                    placeholder="Contoh: 200.000"
                    format="thousand"
                    inputMode="numeric"
                    iconLeft={<Banknote size={17} />}
                    className="text-right"
                    onChange={(value) => onPriceChange(String(value))}
                  />
                </>
              )}
            </div>
          </div>

          <div className="mt-7 grid gap-5 md:grid-cols-2">
            {readOnly ? (
              <>
                <PreviewField label="Gudang" value={selectedWarehouse?.label ?? "-"} icon={<Warehouse size={16} />} />
                <PreviewField label="Showcase" value={showcaseOptions.find((item) => item.value === showcaseId)?.label ?? "-"} icon={<ShoppingBag size={16} />} />
              </>
            ) : (
              <>
                <SearchableSelect label="Gudang" items={warehouseOptions} value={warehouseId ?? ""} multiple={false} placeholder="Pilih gudang" icon={<Warehouse size={17} />} onChange={(value) => onWarehouseChange(String(value))} />
                <SearchableSelect label="Showcase" items={showcaseOptions} value={showcaseId ?? ""} multiple={false} placeholder="Pilih showcase" icon={<ShoppingBag size={17} />} onChange={(value) => onShowcaseChange(String(value))} />
              </>
            )}
          </div>
      </GlassCard>

      {/* ==================================================
          MULTI UNIT
      ================================================== */}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {readOnly ? (
          <MultiUnitStatus enabled={useMultiUnit} />
        ) : (
          <MultiUnitToggle checked={useMultiUnit} onChange={onMultiUnitChange} />
        )}
        {readOnly ? (
          <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-5">
            <p className="text-sm font-semibold text-[var(--fg)]">Promo {useFlashSale ? "aktif" : "tidak aktif"}</p>
            <p className="mt-1 text-xs text-[var(--text-soft)]">Pengaturan promo tampil saat diaktifkan.</p>
          </div>
        ) : (
          <label className="flex cursor-pointer items-start gap-4 rounded-2xl border border-rose-200/70 bg-gradient-to-br from-rose-50/80 via-orange-50/40 to-[var(--surface)] p-5 dark:border-rose-900/50 dark:from-rose-950/30 dark:to-[var(--surface)]">
            <input type="checkbox" checked={Boolean(useFlashSale)} onChange={(event) => onFlashSaleChange(event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-rose-600" />
            <span>
              <span className="block text-sm font-semibold text-rose-900 dark:text-rose-300">Aktifkan Promo</span>
              <span className="mt-1 block text-xs leading-5 text-rose-800/70 dark:text-rose-300/70">Atur harga dan jadwal promo produk.</span>
            </span>
          </label>
        )}
      </div>

      {useFlashSale && (
        <div className="mt-5">
          {readOnly ? (
            <div className="grid gap-4 rounded-2xl border border-rose-200/70 bg-rose-50/50 p-4 sm:grid-cols-3 dark:border-rose-900/50 dark:bg-rose-950/20">
              <PreviewField label="Harga promo" value={formatThousands(salePrice)} icon={<Banknote size={16} />} align="right" />
              <PreviewField label="Mulai promo" value={saleStartsAt || "-"} />
              <PreviewField label="Akhir promo" value={saleEndsAt || "-"} />
            </div>
          ) : (
            <ProductFlashSaleSection
              regularPrice={price}
              salePrice={salePrice}
              startsAt={saleStartsAt}
              endsAt={saleEndsAt}
              onSalePriceChange={onSalePriceChange}
              onStartsAtChange={onSaleStartsAtChange}
              onEndsAtChange={onSaleEndsAtChange}
            />
          )}
        </div>
      )}
    </Section>
  );
}

/* ======================================================
   PREVIEW FIELD
====================================================== */

function PreviewField({
  label,
  value,
  icon,
  align = "left",
}: {
  label: string;
  value?: unknown;
  icon?: React.ReactNode;
  align?: "left" | "right";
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
          flex
          items-center
          gap-1.5
          text-[10px]
          font-medium
          text-[var(--text-soft)]
        "
      >
        {icon && (
          <span className="text-[var(--brand-primary)]">
            {icon}
          </span>
        )}

        {label}
      </p>

      <div
        className={`
          flex
          min-h-11
          items-center
          rounded-xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface)]
          px-3.5
          py-3
          text-sm
          text-[var(--fg)]
          ${
            align === "right"
              ? "justify-end text-right"
              : ""
          }
        `}
      >
        {displayValue}
      </div>
    </div>
  );
}

/* ======================================================
   SECTION
====================================================== */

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

              <h2
                className="
                  text-base
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {title}
              </h2>

            </div>

            {description && (
              <p
                className="
                  mt-1
                  max-w-3xl
                  text-xs
                  leading-5
                  text-[var(--text-soft)]
                "
              >
                {description}
              </p>
            )}

          </div>
        </div>

        {children}

      </div>
    </div>
  );
}

/* ======================================================
   SECTION DIVIDER
====================================================== */

function SectionDivider({
  label,
}: {
  label: string;
}) {
  return (
    <div className="mb-4 flex items-center gap-2">

      <div
        className="
          h-px
          flex-1
          bg-[var(--border-soft)]
        "
      />

      <span
        className="
          px-2
          text-[10px]
          font-semibold
          uppercase
          tracking-[0.12em]
          text-[var(--text-soft)]
        "
      >
        {label}
      </span>

      <div
        className="
          h-px
          flex-1
          bg-[var(--border-soft)]
        "
      />

    </div>
  );
}

/* ======================================================
   MULTI UNIT TOGGLE
====================================================== */

function MultiUnitToggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (
    enabled: boolean
  ) => void;
}) {
  return (
    <div
      className="
        rounded-2xl
        border
        border-amber-200/70
        bg-gradient-to-br
        from-amber-50/80
        via-orange-50/40
        to-[var(--surface)]
        p-5
        dark:border-amber-900/50
        dark:from-amber-950/30
        dark:via-orange-950/10
        dark:to-[var(--surface)]
      "
    >
      <label
        className="
          flex
          cursor-pointer
          items-start
          gap-4
        "
      >
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) =>
            onChange(
              event.target.checked
            )
          }
          className="
            mt-1
            h-4
            w-4
            shrink-0
            accent-amber-600
          "
        />

        <div className="min-w-0">

          <div
            className="
              flex
              flex-wrap
              items-center
              gap-2
            "
          >
            <p
              className="
                text-sm
                font-semibold
                text-amber-900
                dark:text-amber-300
              "
            >
              Gunakan Multi Satuan /
              Konversi
            </p>

            <span
              className="
                rounded-full
                bg-amber-100
                px-2
                py-0.5
                text-[10px]
                font-semibold
                text-amber-700
                dark:bg-amber-900/40
                dark:text-amber-300
              "
            >
              Advanced
            </span>
          </div>

          <p
            className="
              mt-1
              text-xs
              leading-5
              text-amber-800/70
              dark:text-amber-300/70
            "
          >
            Gunakan jika produk dijual
            dalam beberapa satuan seperti
            Pcs, Pack, Dus, Karton, Box,
            Roll, dan lainnya.
          </p>

          <p
            className="
              mt-2
              text-xs
              font-medium
              text-amber-800
              dark:text-amber-300
            "
          >
            Contoh: 1 Dus = 12 Pack • 1
            Pack = 10 PCS
          </p>

        </div>
      </label>
    </div>
  );
}

/* ======================================================
   MULTI UNIT STATUS
====================================================== */

function MultiUnitStatus({
  enabled,
}: {
  enabled: boolean;
}) {
  return (
    <div
      className="
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        p-5
      "
    >
      <div className="flex items-start gap-4">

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
          <Boxes size={18} />
        </div>

        <div className="min-w-0 flex-1">

          <div className="flex flex-wrap items-center gap-2">

            <p
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Multi Satuan / Konversi
            </p>

            <span
              className={`
                rounded-full
                px-2
                py-0.5
                text-[10px]
                font-semibold
                ${
                  enabled
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                    : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                }
              `}
            >
              {enabled
                ? "Aktif"
                : "Tidak Aktif"}
            </span>

          </div>

          <p
            className="
              mt-1
              text-xs
              text-[var(--text-soft)]
            "
          >
            {enabled
              ? "Produk menggunakan beberapa satuan atau konversi."
              : "Produk menggunakan satuan dasar saja."}
          </p>

        </div>
      </div>
    </div>
  );
}

/* ======================================================
   FORMAT THOUSANDS
====================================================== */

function formatThousands(
  value:
    | number
    | string
    | undefined
): string {
  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return "-";
  }

  const numericValue =
    typeof value === "number"
      ? value
      : Number(
          String(value)
            .replace(/,/g, "")
        );

  if (
    !Number.isFinite(
      numericValue
    )
  ) {
    return String(value);
  }

  return new Intl.NumberFormat(
    "en-US",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  ).format(numericValue);
}
/* ======================================================
   MINI INFO
====================================================== */

function MiniInfo({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div
      className="
        rounded-xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface)]
        px-4
        py-3
      "
    >
      <p
        className="
          text-[10px]
          font-medium
          uppercase
          tracking-[0.08em]
          text-[var(--text-soft)]
        "
      >
        {label}
      </p>

      <p
        className="
          mt-1
          truncate
          text-sm
          font-semibold
          text-[var(--fg)]
        "
      >
        {String(value || "0")}
      </p>
    </div>
  );
}
