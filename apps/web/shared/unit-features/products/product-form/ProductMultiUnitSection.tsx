//================================================================================
// apps\web\shared\unit-features\products\product-form\ProductMultiUnitSection.tsx
//================================================================================

"use client";

import {
  Barcode,
  Boxes,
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
  ProductMultiUnitRow,
  ProductUnit,
  SelectOption,
} from "../products-create/types/productCreate.types";

/* ======================================================
   TYPES
====================================================== */

type ProductMultiUnitSectionProps = {
  productUnits: ProductUnit[];
  baseUnit?: string;
  multiUnits: ProductMultiUnitRow[];
  baseCostPrice?: number | string;
  onAdd: () => void;

  onUpdate: (
    id: string,
    field: keyof ProductMultiUnitRow,
    value: ProductMultiUnitRow[keyof ProductMultiUnitRow]
  ) => void;

  onRemove: (id: string) => void;

  readOnly?: boolean;
};

/* ======================================================
   COMPONENT
====================================================== */

export default function ProductMultiUnitSection({
  productUnits,
  multiUnits,
  baseUnit,
  baseCostPrice,
  onAdd,
  onUpdate,
  onRemove,
  readOnly = false,
}: ProductMultiUnitSectionProps) {
  /*
   * Base unit hanya menjadi reference.
   * Yang ditampilkan sebagai card adalah satuan alternatif.
   */
  const conversionUnits =
    multiUnits.filter(
      (row) => row.is_base !== true
    );

  const baseUnitName =
    productUnits.find(
      (unit) =>
        String(unit.id) ===
        String(baseUnit)
    )?.name ??
    "-";

  /*
   * Sama seperti VariantUnitEditor:
   * selalu tampilkan minimal satu form
   * ketika belum ada satuan alternatif.
   */
  const displayUnits = conversionUnits;

  return (
    <Section
      eyebrow="04"
      icon={<Boxes size={18} />}
      title="Multi Satuan / Konversi"
      description="Atur satuan alternatif, nilai konversi, barcode, dan harga per satuan."
    >
      <div className="space-y-4">
        {displayUnits.map(
          (row, index) => {
            const isLast =
              index ===
              displayUnits.length - 1;
            /*
             * Unit yang sudah dipakai tidak boleh
             * dipilih kembali pada card lain.
             */
            const usedUnitIds =
              new Set(
                conversionUnits
                  .filter(
                    (existing) =>
                      existing.temp_id !==
                      row.temp_id
                  )
                  .map(
                    (existing) =>
                      existing.unit_id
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
                    /*
                     * Satuan dasar tidak boleh
                     * dipilih sebagai satuan konversi.
                     */
                    if (
                      String(productUnit.id) ===
                      String(baseUnit)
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
                key={row.temp_id}
                row={row}
                unitIndex={index}
                unitOptions={unitOptions}
                baseUnitName={baseUnitName}
                baseCostPrice={baseCostPrice}
                isLast={isLast}
                readOnly={readOnly}
                onRemove={() =>
                  onRemove(row.temp_id)
                }
                onAddUnit={onAdd}
                onChange={(key, value) =>
                  onUpdate(
                    row.temp_id,
                    key,
                    value
                  )
                }
              />
            );
          }
        )}
      </div>
    </Section>
  );
}

/* ======================================================
   UNIT CARD
====================================================== */

type UnitCardProps = {
  row: ProductMultiUnitRow;
  unitIndex: number;

  unitOptions: SelectOption[];

  baseUnitName: string;

  baseCostPrice:
    | number
    | string
    | undefined;

  isLast: boolean;

  readOnly: boolean;

  onRemove: () => void;

  onAddUnit: () => void;

  onChange: (
    key: keyof ProductMultiUnitRow,
    value: ProductMultiUnitRow[keyof ProductMultiUnitRow]
  ) => void;
};

function UnitCard({
  row,
  unitIndex,
  unitOptions,
  baseUnitName,
  baseCostPrice,
  isLast,
  readOnly,
  onRemove,
  onAddUnit,
  onChange,
}: UnitCardProps) {
  const calculatedCostPrice =
    calculateConvertedCostPrice(
      baseCostPrice,
      row.conversion
    );

  const numericSellingPrice =
    parsePrice(row.price);

  const sellingPriceInvalid =
    calculatedCostPrice !== null &&
    numericSellingPrice !== null &&
    numericSellingPrice <
      calculatedCostPrice;

  const selectedUnit =
    unitOptions.find(
      (option) =>
        option.value ===
        row.unit_id
    );

  if (readOnly) {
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
            HEADER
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
            <PreviewField
              label="Satuan Konversi"
              value={
                selectedUnit?.label ??
                row.unit_id
              }
              icon={
                <Ruler size={16} />
              }
            />

            <PreviewField
              label={`Jumlah Konversi (${baseUnitName})`}
              value={row.conversion}
              icon={
                <Info size={16} />
              }
              align="right"
            />

            <PreviewField
              label="Satuan Dasar"
              value={baseUnitName}
              icon={
                <Ruler size={16} />
              }
            />

            <PreviewField
              label="Barcode"
              value={row.barcode}
              icon={
                <Barcode size={16} />
              }
            />

            <PreviewField
              label="Harga Modal"
              value={formatThousands(
                row.cost_price
              )}
              icon={
                <CircleDollarSign
                  size={16}
                />
              }
              align="right"
            />

            <PreviewField
              label="Harga Jual"
              value={formatThousands(
                row.price
              )}
              icon={
                <CircleDollarSign
                  size={16}
                />
              }
              align="right"
            />
          </div>
        </div>
      </GlassCard>
    );
  }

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
              row.unit_id || ""
            }
            multiple={false}
            onChange={(value) =>
              onChange(
                "unit_id",
                value
                  ? String(value)
                  : ""
              )
            }
          />

          <TextInput
            label={`Jumlah Konversi (${baseUnitName})`}
            value={
              row.conversion ?? ""
            }
            iconLeft={
              <Info size={17} />
            }
            format="decimal2"
            inputMode="decimal"
            placeholder="Contoh: 12.00"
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
            iconLeft={
              <Ruler size={17} />
            }
            disabled
            className="
              cursor-not-allowed
              bg-[var(--surface-soft)]
            "
          />

          {/* ==================================================
              ROW 2
          ================================================== */}

          <TextInput
            label="Barcode"
            value={
              row.barcode || ""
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
              row.cost_price ?? ""
            }
            iconLeft={
              <CircleDollarSign
                size={17}
              />
            }
            format="thousand"
            placeholder={
              calculatedCostPrice !== null
                ? `Rp ${calculatedCostPrice.toLocaleString(
                    "en-US",
                    {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }
                  )}`
                : "Rp 10,000.00"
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
              value={
                row.price ?? ""
              }
              iconLeft={
                <CircleDollarSign
                  size={17}
                />
              }
              format="thousand"
              placeholder={
                calculatedCostPrice !== null
                  ? `Rp ${calculatedCostPrice.toLocaleString(
                      "en-US",
                      {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      }
                    )}`
                  : "Rp 15,000.00"
              }
              className="text-right"
              error={
                sellingPriceInvalid
                  ? "Harga jual tidak boleh lebih rendah dari harga modal konversi."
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
              !row.price && (
                <p className="mt-1 text-xs text-[var(--text-soft)]">
                  Harga jual minimum:{" "}
                  <strong>
                    Rp{" "}
                    {calculatedCostPrice.toLocaleString(
                      "en-US",
                      {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      }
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
              onClick={onAddUnit}
            />
          </div>
        )}
      </div>
    </GlassCard>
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
    typeof baseCostPrice ===
    "number"
      ? baseCostPrice
      : Number(
          String(
            baseCostPrice ?? ""
          ).replace(/,/g, "")
        );

  const conversionValue =
    typeof conversion ===
    "number"
      ? conversion
      : Number(
          String(
            conversion ?? ""
          ).replace(/,/g, "")
        );

  if (
    !Number.isFinite(
      basePrice
    ) ||
    !Number.isFinite(
      conversionValue
    ) ||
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
    return Number.isFinite(
      value
    )
      ? value
      : null;
  }

  const normalized =
    String(value)
      .replace(/,/g, "");

  const result =
    Number(normalized);

  return Number.isFinite(
    result
  )
    ? result
    : null;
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