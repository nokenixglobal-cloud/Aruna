//===============================================================================
// apps\web\shared\unit-features\products\product-form\ProductIdentitySection.tsx
//===============================================================================

"use client";

import {
  Layers3,
  Package,
  Scale,
  Tags,
} from "lucide-react";

import RadioGroup from "@/components/ui/forms/RadioGroup";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";

import type {
  SelectOption,
} from "../products-create/types/productCreate.types";

type ProductIdentitySectionProps = {
  name: string;
  brand: string;
  sku: string;
  barcode: string;
  weight: number | string;
  useVariant: boolean;
  brandOptions: SelectOption[];
  onNameChange: (value: string) => void;
  onBrandChange: (value: string) => void;
  onSkuChange: (value: string) => void;
  onBarcodeChange: (value: string) => void;
  onWeightChange: (value: string) => void;
  onProductModeChange: (
    useVariant: boolean
  ) => void;

  /**
   * Preview mode.
   */
  readOnly?: boolean;
};

export default function ProductIdentitySection({
  name,
  brand,
  sku,
  barcode,
  weight,
  useVariant,
  brandOptions,
  onNameChange,
  onBrandChange,
  onSkuChange,
  onBarcodeChange,
  onWeightChange,
  onProductModeChange,
  readOnly = false,
}: ProductIdentitySectionProps) {

  const selectedBrand =
    brandOptions.find(
      (option) => option.value === brand
    );

  const productModeOptions = [
    {
      value: "simple",
      label: "Produk Simple / Single",
      description:
        "Harga, stok, satuan, dan gudang diatur langsung.",
      icon: <Package size={20} />,
    },
    {
      value: "variant",
      label: "Produk Variant",
      description:
        "Harga dan stok dikelola pada masing-masing varian.",
      icon: <Layers3 size={20} />,
    },
  ];

  const productModeValue = useVariant
    ? "variant"
    : "simple";

  const handleProductModeChange = (
    value: string
  ) => {
    onProductModeChange(value === "variant");
  };

  return (
    <Section
      eyebrow="02"
      icon={<Package size={18} />}
      title="Identitas Produk"
      description="Informasi inti yang akan menjadi identitas produk di seluruh sistem."
    >
      {readOnly ? (
        <div className="space-y-6">
          {/* =================================================
              PRODUCT MODE
          ================================================= */}

          <div>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[var(--fg)]">
                  Model Produk
                </p>

                <p className="mt-1 text-xs text-[var(--text-soft)]">
                  Model pengelolaan harga dan stok produk.
                </p>
              </div>
            </div>

            <RadioGroup
              name="product-mode-preview"
              value={productModeValue}
              options={productModeOptions}
              onChange={() => {}}
              disabled
              columns={2}
            />
          </div>

          {/* =================================================
              BASIC IDENTITY
          ================================================= */}

          <div className="grid gap-5 md:grid-cols-2">
            <PreviewField label="SKU" value={sku} icon={<Package size={16} />} />
            <PreviewField label="Barcode" value={barcode} icon={<BarcodeIcon />} />
            <PreviewField
              label="Nama Produk"
              value={name}
              icon={<Package size={16} />}
            />

            <PreviewField
              label="Brand Produk"
              value={
                selectedBrand?.label ??
                brand
              }
              icon={<Tags size={16} />}
            />

          </div>
          {useVariant && (
            <div className="mt-5 max-w-md">
              <PreviewField label="Berat produk (kg) · berlaku untuk semua varian" value={`${weight || "0"} kg`} icon={<Scale size={16} />} />
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* =================================================
              PRODUCT MODE
          ================================================= */}

          <div>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[var(--fg)]">
                  Model Produk
                </p>

                <p className="mt-1 text-xs text-[var(--text-soft)]">
                  Pilih apakah harga dan stok dikelola
                  langsung atau melalui varian.
                </p>
              </div>

              <span
                className="
                  hidden
                  rounded-full
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-3
                  py-1
                  text-[11px]
                  font-medium
                  text-[var(--text-soft)]
                  sm:inline-flex
                "
              >
                Required
              </span>
            </div>

            <RadioGroup
              name="product-mode"
              value={productModeValue}
              options={productModeOptions}
              onChange={handleProductModeChange}
              columns={2}
            />
          </div>

          {/* =================================================
              BASIC IDENTITY
          ================================================= */}

          <div className="grid gap-5 md:grid-cols-2">
            <TextInput
              label="SKU"
              value={sku}
              placeholder="Contoh: PRD-001"
              iconLeft={<Package size={18} />}
              onChange={(value) => onSkuChange(String(value))}
            />

            <TextInput
              label="Barcode"
              value={barcode}
              placeholder="Contoh: 8991234567890"
              inputMode="numeric"
              iconLeft={<BarcodeIcon />}
              onChange={(value) => onBarcodeChange(String(value))}
            />

            <TextInput
              label="Nama Produk"
              icon={<Package size={18} />}
              value={name}
              onChange={(value) =>
                onNameChange(String(value))
              }
            />

            <SearchableSelect
              label="Brand Produk"
              icon={<Tags size={18} />}
              items={brandOptions}
              value={brand}
              multiple={false}
              onChange={(value) =>
                onBrandChange(
                  String(value ?? "")
                )
              }
            />

          </div>
          {useVariant && (
            <div className="mt-5 max-w-md">
              <TextInput
                label="Berat produk (kg)"
                value={weight}
                placeholder="Contoh: 0.1"
                inputMode="decimal"
                iconLeft={<Scale size={18} />}
                helperText="Berat ini digunakan bersama oleh semua varian."
                onChange={(value) => onWeightChange(String(value))}
              />
            </div>
          )}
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
  icon,
}: {
  label: string;
  value?: unknown;
  icon?: React.ReactNode;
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
          gap-2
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
        <span className="shrink-0 text-[var(--text-soft)]">
          {icon}
        </span>

        <span className="min-w-0 break-words">
          {displayValue}
        </span>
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

/* ===================================================
   BARCODE ICON
=================================================== */

function BarcodeIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 5v14" />
      <path d="M8 5v14" />
      <path d="M12 5v14" />
      <path d="M17 5v14" />
      <path d="M21 5v14" />
      <path d="M5 5v14" />
      <path d="M14 5v14" />
      <path d="M19 5v14" />
    </svg>
  );
}

