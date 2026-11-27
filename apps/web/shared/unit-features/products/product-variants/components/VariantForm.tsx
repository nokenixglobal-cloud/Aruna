//======================================================
// apps/web/shared/unit-features/products/product-variants/components/VariantForm.tsx
//======================================================

"use client";

import {
  Barcode,
  Circle,
  Layers3,
  Maximize,
  Palette,
  Plus,
  Package,
  Ruler,
  ShoppingBag,
  Tag,
  Trash2,
  Warehouse,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import TextInput from "@/components/ui/forms/TextInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import RadioGroup from "@/components/ui/forms/RadioGroup";

import VariantUnitEditor from "./VariantUnitEditor";

import type {
  ProductVariant,
  ProductVariantUnit,
} from "../types/productVariants.types";

import type {
  ProductUnit,
  SelectOption,
} from "../../products-create/types/productCreate.types";

/* ======================================================
   TYPES
====================================================== */

type AttributeType =
  | "warna"
  | "ukuran"
  | "dimensi";

interface VariantFormProps {
  variant: ProductVariant;
  index: number;
  variantNumber?: number;
  canRemove: boolean;
  isLastVariant: boolean;
  isEditVariant?: boolean;
  productUnits: ProductUnit[];
  warehouseOptions: SelectOption[];
  showcaseOptions: SelectOption[];
  attributeType: AttributeType;
  isAttributeTypeLocked?: boolean;

  onAttributeTypeChange: (
    type: AttributeType
  ) => void;

  onSetField: (
    key: keyof ProductVariant,
    value: unknown
  ) => void;

  onSetAttribute: (
    key: string,
    value: string
  ) => void;

  onRemove: () => void;

  onAddVariant: () => void;

  onAddUnit: () => void;

  onRemoveUnit: (
    unitIndex: number
  ) => void;

  onSetUnitField: (
    unitIndex: number,
    key: keyof ProductVariantUnit,
    value: unknown
  ) => void;
}

/* ======================================================
   COMPONENT
====================================================== */

export default function VariantForm({
  variant,
  index,
  variantNumber,
  canRemove,
  isLastVariant,
  isEditVariant = false,
  isAttributeTypeLocked = false,
  productUnits,
  warehouseOptions,
  showcaseOptions,
  attributeType,
  onAttributeTypeChange,
  onSetField,
  onSetAttribute,
  onRemove,
  onAddVariant,
  onAddUnit,
  onRemoveUnit,
  onSetUnitField,
}: VariantFormProps) {
  const attributes =
    variant.attributes || {};
console.log("=== VARIANT FORM ===", {
  price: variant.price,
  cost_price: variant.cost_price,
  priceType: typeof variant.price,
  costPriceType: typeof variant.cost_price,
});
  /* ====================================================
     UNIT OPTIONS
  ==================================================== */

  const unitOptions: SelectOption[] =
    productUnits.map((unit) => ({
      value: unit.id,
      label: unit.name,
    }));

  /* ====================================================
     ATTRIBUTE
  ==================================================== */

  const handleAttributeTypeChange = (
    type: string
  ) => {
    if (
      type !== "warna" &&
      type !== "ukuran" &&
      type !== "dimensi"
    ) {
      return;
    }

    onAttributeTypeChange(type);
  };

  return (

        <GlassCard
          className="
            group
            overflow-hidden
            rounded-[28px]
            border border-[var(--border-soft)]
            bg-[var(--surface)]/80
            p-0
            shadow-[0_12px_40px_rgba(15,23,42,0.045)]
            transition-all duration-300
            hover:border-[var(--brand-primary)]/20
            hover:shadow-[0_20px_55px_rgba(15,23,42,0.075)]
          "
        >
          {/* ==================================================
              HEADER
          ================================================== */}

          <div
            className="
              relative
              overflow-hidden
              border-b border-[var(--border-soft)]
              bg-gradient-to-r
              from-[var(--surface-soft)]/80
              via-[var(--surface-soft)]/40
              to-transparent
              px-4 py-4
              md:px-5
            "
          >
            <div
              className="
                pointer-events-none
                absolute
                -right-10
                -top-16
                h-32
                w-32
                rounded-full
                bg-[var(--brand-primary)]/5
                blur-2xl
                transition-transform
                duration-500
                group-hover:scale-125
              "
            />

            <div
              className="
                relative
                flex
                flex-col
                gap-3
                sm:flex-row
                sm:items-center
                sm:justify-between
              "
            >
              <div
                className="
                  flex
                  min-w-0
                  items-center
                  gap-3
                "
              >
                <div
                  className="
                    flex
                    h-10
                    w-10
                    shrink-0
                    items-center
                    justify-center
                    rounded-2xl
                    bg-[var(--brand-primary-soft)]
                    text-[var(--brand-primary)]
                    ring-1
                    ring-[var(--brand-primary)]/10
                  "
                >
                  <span className="text-xs font-black">
                    {String(
                      variantNumber ?? index + 1
                    ).padStart(2, "0")}
                  </span>
                </div>

                <div className="min-w-0">
                  <div
                    className="
                      flex
                      items-center
                      gap-2
                    "
                  >
                    <Layers3
                      size={14}
                      className="
                        shrink-0
                        text-[var(--brand-primary)]
                      "
                    />

                    <p
                      className="
                        text-sm
                        font-black
                        text-[var(--fg)]
                      "
                    >
                      Variant #{variantNumber ?? index + 1}
                    </p>
                  </div>

                  <p
                    className="
                      mt-0.5
                      truncate
                      text-[10px]
                      text-[var(--text-soft)]
                    "
                  >
                    {variant.name?.trim() ||
                      "Variant belum diberi nama"}
                  </p>
                </div>
              </div>

              {canRemove && (
                <QuickAction
                  size="sm"
                  variant="danger"
                  icon={Trash2}
                  label="Hapus"
                  onClick={onRemove}
                />
              )}
            </div>
          </div>

          {/* ==================================================
              CONTENT
          ================================================== */}

          <div
            className="
              space-y-6
              p-4
              md:p-5
            "
          >
            {/* =================================================
                BASIC INFORMATION
            ================================================= */}

            <FormSection
              icon={Layers3}
              title="Informasi Dasar"
              description="Identitas variant dan barcode."
              tone="primary"
            >
              <div
                className="
                  grid
                  gap-4
                  md:grid-cols-3
                "
              >
                <TextInput
                  label="Nama Variant"
                  value={variant.name || ""}
                  iconLeft={<Tag size={17} />}
                  placeholder="Nama produk induk"
                  disabled
                />

                <TextInput
                  label="SKU"
                  value={variant.sku || ""}
                  iconLeft={<Layers3 size={17} />}
                  placeholder="Masukkan SKU variant"
                  onChange={(value) =>
                    onSetField("sku", value)
                  }
                />

                <TextInput
                  label="Barcode"
                  value={variant.barcode || ""}
                  iconLeft={<Barcode size={17} />}
                  placeholder="Masukkan barcode variant"
                  onChange={(value) =>
                    onSetField(
                      "barcode",
                      String(value)
                    )
                  }
                />
              </div>
            </FormSection>

            {/* =================================================
                BASE UNIT & PRICING
            ================================================= */}

            <FormSection
              icon={Ruler}
              title="Satuan & Harga Dasar"
              description="Tentukan satuan dasar variant dan harga yang berlaku untuk satuan tersebut."
              tone="primary"
            >
              <div
                className="
                  grid
                  gap-4
                  md:grid-cols-3
                "
              >
                <SearchableSelect
                  label="Satuan Dasar"
                  icon={<Ruler size={17} />}
                  items={unitOptions}
                  value={
                    variant.base_unit_id || ""
                  }
                  multiple={false}
                  onChange={(value) =>
                    onSetField(
                      "base_unit_id",
                      value
                        ? String(value)
                        : undefined
                    )
                  }
                />

                <TextInput
                  label="Harga Modal"
                  value={
                    variant.cost_price || ""
                  }
                  format="thousand"
                  prefix="Rp"
                  placeholder="10.000"
                  className="text-right"
                  onChange={(value) =>
                    onSetField(
                      "cost_price",
                      value
                    )
                  }
                />

                <TextInput
                  label="Harga Jual"
                  value={variant.price || ""}
                  format="thousand"
                  prefix="Rp"
                  placeholder="12.000"
                  className="text-right"
                  onChange={(value) =>
                    onSetField(
                      "price",
                      value
                    )
                  }
                />
              </div>
            </FormSection>

            <FormSection
              icon={Tag}
              title="Promo Variant"
              description="Harga promo berlaku untuk satuan dasar variant selama jadwal aktif; satuan konversi mengikuti persentase diskon yang sama."
              tone="blue"
            >
              <div className="grid gap-4 md:grid-cols-3">
                <TextInput label="Harga Promo" value={variant.discount_price || ""} format="thousand" prefix="Rp" placeholder="10.000" className="text-right" onChange={(value) => onSetField("discount_price", value)} />
                <DatePicker label="Mulai Promo" value={variant.discount_start_at || ""} onChange={(value) => onSetField("discount_start_at", value || "")} placeholder="Pilih tanggal mulai" />
                <DatePicker label="Akhir Promo" value={variant.discount_end_at || ""} onChange={(value) => onSetField("discount_end_at", value || "")} placeholder="Pilih tanggal akhir" />
              </div>
              <p className="mt-3 text-xs text-[var(--text-soft)]">Isi harga dan kedua waktu promo. Kosongkan semuanya untuk menghapus promo.</p>
            </FormSection>

            {/* =================================================
                VARIANT ATTRIBUTE
            ================================================= */}

            <FormSection
              icon={Palette}
              title="Atribut Variant"
              description="Semua variant dalam produk wajib menggunakan satu jenis atribut yang sama."
              tone="blue"
            >
              <div className="space-y-4">
                <div
                  className={
                    isAttributeTypeLocked
                      ? "pointer-events-none opacity-60"
                      : ""
                  }
                >
                <RadioGroup
                  name="product-variant-attribute"
                  value={attributeType}
                  disabled={isAttributeTypeLocked}
                  options={[
                    {
                      value: "warna",
                      label: "Warna",
                      description:
                        "Contoh: Merah, Biru, Hitam.",
                      icon: <Circle size={19} />,
                    },
                    {
                      value: "ukuran",
                      label: "Ukuran",
                      description:
                        "Contoh: S, M, L, XL.",
                      icon: <Ruler size={19} />,
                    },
                    {
                      value: "dimensi",
                      label: "Dimensi",
                      description:
                        "Contoh: 20 × 30 × 10 cm.",
                      icon: <Maximize size={19} />,
                    },
                  ]}
                  onChange={
                    handleAttributeTypeChange
                  }
                />
              </div>

              <div className="grid gap-4 md:grid-cols-4">
                <div className="md:col-span-2">
                  {attributeType === "warna" && (
                    <TextInput
                      label="Warna"
                      value={attributes.warna || ""}
                      iconLeft={<Circle size={17} />}
                      placeholder="Contoh: Merah"
                      onChange={(value) =>
                        onSetAttribute(
                          "warna",
                          String(value)
                        )
                      }
                    />
                  )}

                  {attributeType === "ukuran" && (
                    <TextInput
                      label="Ukuran"
                      value={attributes.ukuran || ""}
                      iconLeft={<Ruler size={17} />}
                      placeholder="Contoh: XL"
                      onChange={(value) =>
                        onSetAttribute(
                          "ukuran",
                          String(value)
                        )
                      }
                    />
                  )}

                  {attributeType === "dimensi" && (
                    <TextInput
                      label="Dimensi"
                      value={attributes.dimensi || ""}
                      iconLeft={<Maximize size={17} />}
                      placeholder="Contoh: 20 × 30 × 10 cm"
                      onChange={(value) =>
                        onSetAttribute(
                          "dimensi",
                          String(value)
                        )
                      }
                    />
                  )}
                </div>

                <TextInput
                  label="Stock Awal"
                  format="decimal2"
                  className="text-right"
                  value={variant.stock || ""}
                  iconLeft={<Package size={17} />}
                  placeholder="Masukkan jumlah stock awal"
                  onChange={(value) =>
                    onSetField(
                      "stock",
                      value
                    )
                  }
                />

                <TextInput
                  label="Min. Stock"
                  format="decimal2"
                  className="text-right"
                  value={variant.min_stock || ""}
                  iconLeft={<Package size={17} />}
                  placeholder="Masukkan minimum stock"
                  onChange={(value) =>
                    onSetField(
                      "min_stock",
                      value
                    )
                  }
                />

                {/* =================================================
                    ROW 2
                    Gudang = 1
                    Showcase = 1
                ================================================= */}

                <div className="md:col-span-2">
                  <SearchableSelect
                    label="Gudang"
                    items={warehouseOptions}
                    value={variant.warehouse_id || ""}
                    multiple={false}
                    placeholder="Pilih gudang"
                    icon={<Warehouse size={17} />}
                    onChange={(value) => {
                      onSetField(
                        "warehouse_id",
                        value
                          ? String(value)
                          : undefined
                      );

                      onSetField(
                        "showcase_id",
                        undefined
                      );
                    }}
                  />
                </div>

                <div className="md:col-span-2">
                  <SearchableSelect
                    label="Showcase"
                    items={showcaseOptions}
                    value={variant.showcase_id || ""}
                    multiple={false}
                    placeholder="Pilih showcase"
                    icon={<ShoppingBag size={17} />}
                    onChange={(value) =>
                      onSetField(
                        "showcase_id",
                        value
                          ? String(value)
                          : undefined
                      )
                    }
                  />
                </div>
              </div>
              </div>
            </FormSection>

            {/* =================================================
                OPTIONAL CONVERSION
            ================================================= */}

            <FormSection
              icon={Ruler}
              title="Konversi Satuan"
              description="Opsional. Aktifkan jika variant memiliki satuan tambahan selain satuan dasar."
              tone="amber"
            >
              <div
                className="
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]/40
                  p-3
                "
              >
                <CheckboxFilterItem
                  label="Gunakan Konversi Satuan"
                  description="Aktifkan jika variant memiliki satuan tambahan selain satuan dasar. Contoh: 1 Dus = 12 Pcs."
                  checked={Boolean(
                    variant.useConversion
                  )}
                  onChange={(checked) =>
                    onSetField(
                      "useConversion",
                      checked
                    )
                  }
                />
              </div>
            </FormSection>

            {/* =================================================
                ADDITIONAL UNITS
            ================================================= */}

            {variant.useConversion && (
              <VariantUnitEditor
                variant={variant}
                variantIndex={index}
                productUnits={productUnits}
                onAddUnit={onAddUnit}
                onRemoveUnit={onRemoveUnit}
                onSetUnitField={
                  onSetUnitField
                }
              />
            )}

            {/* =================================================
                ADD VARIANT
            ================================================= */}

            {isLastVariant && !isEditVariant && (
              <div
                className="
                  flex
                  justify-end
                  border-t
                  border-[var(--border-soft)]
                  pt-5
                "
              >
                <QuickAction
                  size="sm"
                  variant="secondary"
                  icon={Plus}
                  label="Tambah Variant"
                  onClick={onAddVariant}
                />
              </div>
            )}
          </div>
        </GlassCard>

  );
}

/* ======================================================
   FORM SECTION
====================================================== */

function FormSection({
  icon: Icon,
  title,
  description,
  tone,
  children,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  tone:
    | "primary"
    | "blue"
    | "amber";
  children: React.ReactNode;
}) {
  const styles = {
    primary: {
      dot: "bg-[var(--brand-primary)]",
      icon: "bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]",
    },

    blue: {
      dot: "bg-blue-500",
      icon: "bg-blue-50 text-blue-600",
    },

    amber: {
      dot: "bg-amber-500",
      icon: "bg-amber-50 text-amber-600",
    },
  };

  const style = styles[tone];

  return (
    <section>
      <div
        className="
          mb-4
          flex
          items-start
          gap-3
        "
      >
        <div
          className={[
            "flex h-8 w-8 shrink-0",
            "items-center justify-center",
            "rounded-xl",
            style.icon,
          ].join(" ")}
        >
          <Icon size={15} />
        </div>

        <div className="min-w-0">
          <div
            className="
              flex
              items-center
              gap-2
            "
          >
            <span
              className={[
                "h-1.5 w-1.5 rounded-full",
                style.dot,
              ].join(" ")}
            />

            <h4
              className="
                text-xs
                font-black
                uppercase
                tracking-[0.12em]
                text-[var(--fg)]
              "
            >
              {title}
            </h4>
          </div>

          <p
            className="
              mt-1
              text-[10px]
              leading-relaxed
              text-[var(--text-soft)]
            "
          >
            {description}
          </p>
        </div>
      </div>

      {children}
    </section>
  );
}
