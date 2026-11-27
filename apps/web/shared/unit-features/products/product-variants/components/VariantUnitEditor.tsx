//======================================================
// apps/web/shared/unit-features/products/product-variants/components/VariantUnitEditor.tsx
//======================================================

"use client";

import {
  Barcode,
  CircleDollarSign,
  Info,
  Plus,
  Ruler,
  Trash2,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import TextInput from "@/components/ui/forms/TextInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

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

interface VariantUnitEditorProps {
  variant: ProductVariant;
  variantIndex: number;

  productUnits: ProductUnit[];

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

export default function VariantUnitEditor({
  variant,
  variantIndex,
  productUnits,
  onAddUnit,
  onRemoveUnit,
  onSetUnitField,
}: VariantUnitEditorProps) {
  const units = (variant.units || []).filter(
    (unit) => unit.is_base !== true
  );
  /* ====================================================
     BASE UNIT REFERENCE
  ==================================================== */

  const baseUnit =
    productUnits.find(
      (unit) =>
        unit.id ===
        variant.base_unit_id
    );

  const baseUnitName =
    baseUnit?.name ||
    "Satuan Dasar";

  /* ====================================================
     ALWAYS SHOW FIRST FORM
  ==================================================== */

  const displayUnits: ProductVariantUnit[] =
    units.length > 0
      ? units
      : [
          {
            unit_id: "",
            conversion: "",
            sku: "",
            barcode: "",
            cost_price: "",
            price: "",
            is_base: false,
          },
        ];

  return (
    <div className="space-y-4 pt-1">
      {/* ==================================================
          ADDITIONAL UNIT CARDS
      ================================================== */}

      {displayUnits.map(
        (
          unit,
          unitIndex
        ) => {
          const isLast =
            unitIndex ===
            displayUnits.length - 1;

          /* ==================================================
             USED UNIT IDS
          ================================================== */

          const usedUnitIds =
            new Set(
              units
                .map(
                  (
                    existingUnit,
                    existingIndex
                  ) =>
                    existingIndex !==
                      unitIndex &&
                    existingUnit.unit_id
                      ? existingUnit.unit_id
                      : null
                )
                .filter(
                  (
                    id
                  ): id is string =>
                    Boolean(id)
                )
            );

          const unitOptions: SelectOption[] =
            productUnits
              .filter(
                (productUnit) => {
                  if (
                    productUnit.id ===
                    variant.base_unit_id
                  ) {
                    return false;
                  }

                  if (
                    usedUnitIds.has(
                      productUnit.id
                    )
                  ) {
                    return false;
                  }

                  return true;
                }
              )
              .map(
                (productUnit) => ({
                  value:
                    productUnit.id,
                  label:
                    productUnit.name,
                })
              );

          return (
            <UnitCard
              key={`${variant.id || variantIndex}-${unitIndex}`}
              unit={unit}
              unitIndex={
                unitIndex
              }
              unitOptions={
                unitOptions
              }
              baseUnitName={
                baseUnitName
              }
              baseCostPrice={
                variant.cost_price
              }
              isLast={isLast}
              onRemove={() => {
                if (
                  units.length > 0
                ) {
                  onRemoveUnit(
                    unitIndex
                  );
                }
              }}
              onAddUnit={
                onAddUnit
              }
              onChange={(
                key,
                value
              ) =>
                onSetUnitField(
                  unitIndex,
                  key,
                  value
                )
              }
            />
          );
        }
      )}
    </div>
  );
}

/* ======================================================
   UNIT CARD
====================================================== */

interface UnitCardProps {
  unit: ProductVariantUnit;
  unitIndex: number;

  unitOptions: SelectOption[];

  baseUnitName: string;

  baseCostPrice:
    | number
    | string
    | undefined;

  isLast: boolean;

  onRemove: () => void;

  onAddUnit: () => void;

  onChange: (
    key: keyof ProductVariantUnit,
    value: unknown
  ) => void;
}

function UnitCard({
  unit,
  unitIndex,
  unitOptions,
  baseUnitName,
  baseCostPrice,
  isLast,
  onRemove,
  onAddUnit,
  onChange,
}: UnitCardProps) {
  const calculatedCostPrice =
    calculateConvertedCostPrice(
      baseCostPrice,
      unit.conversion
    );

  const numericSellingPrice =
    parsePrice(unit.price);

  const sellingPriceInvalid =
    calculatedCostPrice !== null &&
    numericSellingPrice !== null &&
    numericSellingPrice <
      calculatedCostPrice;

  return (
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
          CARD HEADER
      ================================================== */}

      <div
        className="
          border-b
          border-amber-200/70
          px-4
          py-3.5
        "
      >
        <div
          className="
            flex
            items-center
            justify-between
            gap-3
          "
        >
          <div
            className="
              flex
              min-w-0
              items-center
              gap-2.5
            "
          >
            <div
              className="
                flex
                h-8
                w-8
                shrink-0
                items-center
                justify-center
                rounded-xl
                border
                border-amber-200
                bg-amber-100
                text-amber-700
              "
            >
              <Ruler size={15} />
            </div>

            <div className="min-w-0">
              <p
                className="
                  text-xs
                  font-black
                  text-amber-950
                "
              >
                Satuan Tambahan #
                {unitIndex + 1}
              </p>

              <p
                className="
                  mt-0.5
                  text-[10px]
                  text-amber-700
                "
              >
                Berdasarkan satuan dasar{" "}
                <strong>
                  {baseUnitName}
                </strong>
              </p>
            </div>
          </div>

          <QuickAction
            size="sm"
            variant="danger"
            icon={Trash2}
            label="Hapus"
            onClick={onRemove}
            className="
              min-h-8
              shrink-0
              px-2
              py-1
              text-[10px]
            "
          />
        </div>
      </div>

      {/* ==================================================
          FIELDS
      ================================================== */}

      <div className="p-4">
        <div
          className="
            grid
            gap-4
            md:grid-cols-3
          "
        >
          {/* ==================================================
              ROW 1
          ================================================== */}

          <SearchableSelect
            label="Satuan Konversi"
            icon={
              <Ruler size={17} />
            }
            items={unitOptions}
            value={
              unit.unit_id || ""
            }
            multiple={false}
            onChange={(value) => {
              onChange(
                "unit_id",
                String(value ?? "")
              );
            }}
          />

          <TextInput
            label={`Jumlah Konversi (${baseUnitName})`}
            value={
              unit.conversion ?? ""
            }
            iconLeft={
              <Info size={17} />
            }
            format="decimal2"
            placeholder="0.00"
            className="text-right"
            onChange={(value) => {
              const numericValue =
                Number(
                  String(value ?? "")
                    .replace(/,/g, "")
                );

              onChange(
                "conversion",
                Number.isFinite(
                  numericValue
                )
                  ? Math.max(
                      0,
                      numericValue
                    )
                  : 0
              );
            }}
          />
          <TextInput
            label="Satuan Dasar"
            value={baseUnitName}
            iconLeft={<Ruler size={17} />}
            disabled
            className="cursor-not-allowed"
          />

          {/* ==================================================
              ROW 2
          ================================================== */}

          <TextInput
            label="Barcode"
            value={
              unit.barcode || ""
            }
            iconLeft={
              <Barcode size={17} />
            }
            placeholder="Masukkan barcode"
            onChange={(value) =>
              onChange(
                "barcode",
                String(value)
              )
            }
          />

          <TextInput
            label="Harga Modal"
            value={
              unit.cost_price ?? ""
            }
            iconLeft={
              <CircleDollarSign
                size={17}
              />
            }
            format="thousand"
            placeholder={
              calculatedCostPrice
                ? `Rp ${calculatedCostPrice.toLocaleString(
                    "id-ID"
                  )}`
                : "Rp, 10.000"
            }
            className="text-right"
            onChange={(value) =>
              onChange(
                "cost_price",
                value
              )
            }
          />

<div>
  <TextInput
    label="Harga Jual"
    value={unit.price ?? ""}
    iconLeft={
      <CircleDollarSign
        size={17}
      />
    }
    format="thousand"
    placeholder={
      calculatedCostPrice
        ? `Rp ${calculatedCostPrice.toLocaleString(
            "id-ID"
          )}`
        : "Rp, 15.000"
    }
    className="text-right"
    error={
      sellingPriceInvalid
        ? "Harga jual tidak boleh lebih rendah dari harga modal."
        : undefined
    }
    onChange={(value) =>
      onChange(
        "price",
        value
      )
    }
  />

  {calculatedCostPrice !== null &&
    !unit.price && (
      <p className="mt-1 text-xs text-[var(--text-soft)]">
        Harga jual minimum:{" "}
        <strong>
          Rp{" "}
          {calculatedCostPrice.toLocaleString(
            "id-ID"
          )}
        </strong>
      </p>
    )}
</div>
        </div>

        {/* ==================================================
            ADD CONVERSION BUTTON
        ================================================== */}

        {isLast && (
          <div
            className="
              mt-4
              flex
              justify-end
              border-t
              border-amber-200/70
              pt-4
            "
          >
            <QuickAction
              size="sm"
              variant="secondary"
              icon={Plus}
              label="Tambah Konversi Satuan"
              onClick={
                onAddUnit
              }
            />
          </div>
        )}
      </div>
    </GlassCard>
  );
}

/* ======================================================
   REFERENCE FIELD
====================================================== */

function ReferenceField({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div
      className="
        min-h-[42px]
        rounded-xl
        border
        border-[var(--brand-primary)]/10
        bg-[var(--surface)]/70
        px-3
        py-2
      "
    >
      <div
        className="
          flex
          items-center
          gap-1.5
        "
      >
        {icon && (
          <span className="text-[var(--brand-primary)]">
            {icon}
          </span>
        )}

        <p
          className="
            text-[9px]
            font-bold
            uppercase
            tracking-wide
            text-[var(--text-soft)]
          "
        >
          {label}
        </p>
      </div>

      <p
        className="
          mt-1
          truncate
          text-xs
          font-bold
          text-[var(--fg)]
        "
      >
        {value}
      </p>
    </div>
  );
}

/* ======================================================
   CALCULATE CONVERTED COST PRICE
====================================================== */

function calculateConvertedCostPrice(
  baseCostPrice:
    | number
    | string
    | undefined,
  conversion:
    | number
    | string
    | undefined
): number | null {
  const basePrice =
    typeof baseCostPrice === "number"
      ? baseCostPrice
      : Number(
          String(baseCostPrice ?? "")
            .replace(/\./g, "")
            .replace(",", ".")
        );

  const conversionValue =
    typeof conversion === "number"
      ? conversion
      : Number(
          String(conversion ?? "")
            .replace(/\./g, "")
            .replace(",", ".")
        );

  if (
    !Number.isFinite(basePrice) ||
    !Number.isFinite(conversionValue) ||
    conversionValue <= 0
  ) {
    return null;
  }

  return (
    basePrice *
    conversionValue
  );
}

function parsePrice(
  value:
    | number
    | string
    | undefined
): number | null {
  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return null;
  }

  if (
    typeof value === "number"
  ) {
    return Number.isFinite(value)
      ? value
      : null;
  }

  const normalized =
    String(value)
      .replace(/\./g, "")
      .replace(",", ".");

  const result =
    Number(normalized);

  return Number.isFinite(result)
    ? result
    : null;
}