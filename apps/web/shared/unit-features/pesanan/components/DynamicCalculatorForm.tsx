//===================================================================
// apps\web\shared\unit-features\pesanan\components\DynamicCalculatorForm.tsx
//===================================================================

"use client";

import { useMemo } from "react";
import {
  Boxes,
  Calculator,
  Cuboid,
  Ruler,
} from "lucide-react";

import {
  ProductSchema,
  getCalculationType,
  getDimensionUnit,
  getResultUnit,
  isAreaType,
  isVolumeType,
  isLengthType,
} from "@/lib/order-engine";

import TextInput from "@/components/ui/forms/TextInput";

// =====================================================
// TYPES
// =====================================================

export type DynamicCalculatorMode =
  | "TENANT"
  | "UNIT";

export type FieldSchema = {
  key: string;
  label: string;
  unit?: string;
  type?: "number" | "text";
  min?: number;
};

export type DynamicCalculatorValues = {
  [key: string]: any;
  width?: number;
  height?: number;
  depth?: number;
  qty?: number;

  assembled_spec?: {
    materials?: unknown[];
    overhead?: number;
    labor?: number;
    profit?: number;
    subtotal_material?: number;
    total_price?: number;
  } | null;
};

export type DynamicCalculatorFormProps = {
  mode: DynamicCalculatorMode;
  entityId: string;
  tenantId?: string | null;
  unitUuid?: string | null;
  product: ProductSchema;
  values: DynamicCalculatorValues;
  onChange: (v: DynamicCalculatorValues) => void;
};

// =====================================================
// FIELD CONFIG
// =====================================================

function getFields(
  product: ProductSchema,
): FieldSchema[] {
  const source = product as any;

  const qtyUnit =
    source.unit_name ||
    source.unitName ||
    source.unit ||
    "Unit";

  const calculationType =
    getCalculationType(product);

  const unit =
    getDimensionUnit(product);

  // ===================================================
  // AREA
  // ===================================================

  if (isAreaType(calculationType)) {
    return [
      {
        key: "width",
        label: "Panjang",
        unit,
        type: "number",
        min: 0,
      },
      {
        key: "height",
        label: "Lebar",
        unit,
        type: "number",
        min: 0,
      },
      {
        key: "qty",
        label: "Quantity",
        unit: qtyUnit,
        type: "number",
        min: 0,
      },
    ];
  }

  // ===================================================
  // VOLUME
  // ===================================================

  if (isVolumeType(calculationType)) {
    return [
      {
        key: "width",
        label: "Panjang",
        unit,
        type: "number",
        min: 0,
      },
      {
        key: "height",
        label: "Lebar",
        unit,
        type: "number",
        min: 0,
      },
      {
        key: "depth",
        label: "Tinggi",
        unit,
        type: "number",
        min: 0,
      },
      {
        key: "qty",
        label: "Quantity",
        unit: qtyUnit,
        type: "number",
        min: 0,
      },
    ];
  }

  // ===================================================
  // LENGTH
  // ===================================================

  if (isLengthType(calculationType)) {
    return [
      {
        key: "width",
        label: "Panjang",
        unit,
        type: "number",
        min: 0,
      },
      {
        key: "qty",
        label: "Quantity",
        unit: qtyUnit,
        type: "number",
        min: 0,
      },
    ];
  }

  // ===================================================
  // UNIT / PCS / CUSTOM FALLBACK
  // ===================================================

  return [
    {
      key: "qty",
      label: "Quantity",
      unit: qtyUnit,
      type: "number",
      min: 0,
    },
  ];
}

// =====================================================
// FIELD UI
// =====================================================

function getFieldIcon(
  fieldKey: string,
) {
  switch (fieldKey) {
    case "width":
    case "height":
      return <Ruler size={18} />;

    case "depth":
      return <Cuboid size={18} />;

    case "qty":
      return <Boxes size={18} />;

    default:
      return <Calculator size={18} />;
  }
}

// =====================================================
// COMPONENT
// =====================================================

export default function DynamicCalculatorForm({
  mode,
  entityId,
  tenantId = null,
  unitUuid = null,
  product,
  values,
  onChange,
}: DynamicCalculatorFormProps) {
  // ===================================================
  // OWNERSHIP
  // ===================================================

  const ownership = useMemo(() => {
    if (mode === "TENANT") {
      return {
        tenant_id:
          tenantId ||
          entityId ||
          null,
        unit_uuid: null,
      };
    }

    return {
      tenant_id: null,
      unit_uuid:
        unitUuid ||
        entityId ||
        null,
    };
  }, [
    mode,
    entityId,
    tenantId,
    unitUuid,
  ]);

  const hasValidOwnership =
    mode === "TENANT"
      ? Boolean(
          ownership.tenant_id,
        ) &&
        !ownership.unit_uuid
      : Boolean(
          ownership.unit_uuid,
        ) &&
        !ownership.tenant_id;

  // ===================================================
  // PRODUCT
  // ===================================================

  const source = product as any;

  const qtyUnit = String(
    source.unit_name ||
      source.unitName ||
      source.unit ||
      "Unit",
  );

  /*
   * IMPORTANT:
   * Semua deteksi calculation type sekarang
   * menggunakan order-engine.ts sebagai sumber utama.
   */
  const calculationType =
    getCalculationType(product);

  const dimensionUnit =
    getDimensionUnit(product);

  const isArea =
    isAreaType(calculationType);

  const isVolume =
    isVolumeType(calculationType);

  const isLength =
    isLengthType(calculationType);

  const resultUnit =
    getResultUnit(product);

  // ===================================================
  // FIELDS
  // ===================================================

  const fields = useMemo(
    () => getFields(product),
    [product],
  );

  const dimensionFields =
    fields.filter(
      (field) =>
        field.key !== "qty",
    );

  const quantityFields =
    fields.filter(
      (field) =>
        field.key === "qty",
    );

  // ===================================================
  // DISPLAY CALCULATION
  // ===================================================

  const calcAmount = useMemo(() => {
    const w = Number(
      values.width ?? 0,
    );

    const h = Number(
      values.height ?? 0,
    );

    const d = Number(
      values.depth ?? 0,
    );

    if (isArea) {
      return w * h;
    }

    if (isVolume) {
      return w * h * d;
    }

    if (isLength) {
      return w;
    }

    return Number(
      values.qty ?? 0,
    );
  }, [
    values.width,
    values.height,
    values.depth,
    values.qty,
    isArea,
    isVolume,
    isLength,
  ]);

  // ===================================================
  // CHANGE
  // ===================================================

  const handleNumberChange = (
    key: string,
    value: string,
  ) => {
    const numericValue =
      value === ""
        ? 0
        : Number(value);

    onChange({
      ...values,
      [key]: Number.isFinite(
        numericValue,
      )
        ? numericValue
        : 0,
      tenant_id:
        ownership.tenant_id,
      unit_uuid:
        ownership.unit_uuid,
    });
  };

  // ===================================================
  // LABELS
  // ===================================================

  const resultLabel = isArea
    ? `Luas (${resultUnit})`
    : isVolume
      ? `Volume (${resultUnit})`
      : `Jumlah (${resultUnit})`;

  // ===================================================
  // RENDER
  // =====================================================

  return (
    <div
      className="flex flex-col gap-4"
      data-order-mode={mode}
      data-entity-id={entityId}
      data-tenant-id={
        ownership.tenant_id || ""
      }
      data-unit-uuid={
        ownership.unit_uuid || ""
      }
    >
      {/* INVALID OWNERSHIP */}

      {!hasValidOwnership && (
        <div
          className="
            rounded-xl
            border border-red-200
            bg-red-50
            p-3
            text-sm
            text-red-700
          "
        >
          Konteks order tidak valid.
          Pastikan tenant atau unit
          tersedia sesuai mode.
        </div>
      )}

      {/* =================================================
          DIMENSIONS + RESULT
      ================================================= */}

      {dimensionFields.length > 0 && (
        <div
          className="
            grid
            grid-cols-1
            gap-4
            sm:grid-cols-2
            lg:grid-cols-4
          "
        >
          {dimensionFields.map(
            (field) => (
              <TextInput
                key={field.key}
                label={`${field.label} (${dimensionUnit})`}
                type="text"
                inputMode="decimal"
                format="decimal2"
                value={
                  values[field.key] ?? ""
                }
                placeholder="0.00"
                icon={getFieldIcon(
                  field.key,
                )}
                size="md"
                variant="default"
                disabled={
                  !hasValidOwnership
                }
                className="text-right tabular-nums"
                onValueChange={(value) =>
                  handleNumberChange(
                    field.key,
                    String(value ?? ""),
                  )
                }
              />
            ),
          )}

          {(isArea ||
            isVolume ||
            isLength) && (
            <TextInput
              label={resultLabel}
              type="text"
              inputMode="decimal"
              value={calcAmount.toLocaleString(
                "id-ID",
                {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                },
              )}
              placeholder="0.00"
              icon={
                <Calculator size={18} />
              }
              size="md"
              variant="soft"
              className="text-right tabular-nums"
              readOnly
            />
          )}
        </div>
      )}

      {/* =================================================
          QUANTITY
      ================================================= */}

      {quantityFields.length > 0 && (
        <div
          className="
            grid
            grid-cols-1
            gap-4
            sm:grid-cols-2
            lg:max-w-[760px]
          "
        >
          {quantityFields.map(
            (field) => (
              <TextInput
                key={field.key}
                label={field.label}
                type="text"
                inputMode="decimal"
                format="decimal2"
                value={
                  values[field.key] ?? ""
                }
                placeholder="0.00"
                icon={getFieldIcon(
                  field.key,
                )}
                size="md"
                variant="default"
                disabled={
                  !hasValidOwnership
                }
                className="text-right tabular-nums"
                onValueChange={(value) =>
                  handleNumberChange(
                    field.key,
                    String(value ?? ""),
                  )
                }
              />
            ),
          )}

          <TextInput
            label="Satuan"
            type="text"
            value={qtyUnit}
            placeholder="Satuan produk"
            icon={
              <Boxes size={18} />
            }
            size="md"
            variant="soft"
            readOnly
          />
        </div>
      )}

      {/* =================================================
          FALLBACK TOTAL
      ================================================= */}

      {fields.length === 1 &&
        fields[0]?.key ===
          "qty" && (
          <TextInput
            label="Total"
            type="text"
            inputMode="decimal"
            value={Number(
              values.qty ?? 0,
            ).toLocaleString("id-ID", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
            placeholder="0.00"
            icon={
              <Calculator size={18} />
            }
            size="md"
            variant="soft"
            className="text-right tabular-nums"
            readOnly
          />
        )}
    </div>
  );
}