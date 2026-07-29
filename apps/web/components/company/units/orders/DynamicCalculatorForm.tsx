//============================================================================
// D:\aruna\apps\web\components\company\units\orders\DynamicCalculatorForm.tsx
//============================================================================

"use client";

import { useMemo } from "react";
import { ProductSchema } from "@/lib/order-engine";

export type FieldSchema = {
  key: string;
  label: string;
  unit?: string;
  type?: "number" | "text";
  min?: number;
};

function getFields(product: any): FieldSchema[] {
  const calcType =
    product.calculationType ||
    product.calculation_type ||
    "";

  const qtyUnit =
    product.unit_name ||
    product.unitName ||
    product.unit ||
    "Unit";

  const priceUnit =
    product.pricing_unit_name ||
    product.pricingUnitName ||
    product.unitType ||
    calcType ||
    "m";

  const unitName = String(priceUnit).toLowerCase();

  const isArea = /2$/.test(calcType);
  const isVolume = /3$/.test(calcType);
  const isLength = /1$/.test(calcType);

  let unit = "m";

  if (unitName.includes("cm")) unit = "cm";
  else if (unitName.includes("mm")) unit = "mm";
  else if (unitName.includes("ltr")) unit = "ltr";

  if (isArea) {
    return [
      { key: "width", label: "Panjang", unit },
      { key: "height", label: "Lebar", unit },
      { key: "qty", label: "Quantity", unit: qtyUnit },
    ];
  }

  if (isVolume) {
    return [
      { key: "width", label: "Panjang", unit },
      { key: "height", label: "Lebar", unit },
      { key: "depth", label: "Tinggi", unit },
      { key: "qty", label: "Quantity", unit: qtyUnit },
    ];
  }

  if (isLength) {
    return [
      { key: "width", label: "Panjang", unit },
      { key: "qty", label: "Quantity", unit: qtyUnit },
    ];
  }

  return [
    { key: "qty", label: "Quantity", unit: qtyUnit },
  ];
}

export default function DynamicCalculatorForm({
  product,
  values,
  onChange,
}: {
  product: ProductSchema;
  values: any;
  onChange: (v: any) => void;
}) {
  const calcType =
    (product as any).calculationType ||
    (product as any).calculation_type ||
    "";

  const resultUnit =
    (product as any).pricing_unit_name ||
    (product as any).pricingUnitName ||
    (product as any).unitType ||
    calcType ||
    "";

  const qtyUnit =
    (product as any).unit_name ||
    (product as any).unitName ||
    (product as any).unit ||
    "Unit";

  const isArea = /2$/.test(calcType);
  const isVolume = /3$/.test(calcType);
  const isLength = /1$/.test(calcType);

  const fields = useMemo(
    () => getFields(product),
    [product]
  );

  const calcAmount = useMemo(() => {
    const w = Number(values.width || 0);
    const h = Number(values.height || 0);
    const d = Number(values.depth || 0);

    if (isArea) return w * h;
    if (isVolume) return w * h * d;
    if (isLength) return w;

    return Number(values.qty || 0);
  }, [values, isArea, isVolume, isLength]);

  return (
    <div className="flex flex-col gap-3">

      {/* DIMENSI */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">

        {fields
          .filter((f) => f.key !== "qty")
          .map((f) => (
            <div
              key={f.key}
              className="flex flex-col gap-1"
            >
              <label className="text-xs text-muted-foreground">
                {f.label}{" "}
                {f.unit && `(${f.unit})`}
              </label>

              <div className="flex items-center border rounded px-2">
                <input
                  type="number"
                  min={0}
                  value={values[f.key] ?? ""}
                  onChange={(e) =>
                    onChange({
                      ...values,
                      [f.key]:
                        Number(
                          e.target.value
                        ) || 0,
                    })
                  }
                  className="w-full py-2 bg-transparent outline-none"
                />

                {f.unit && (
                  <span className="text-xs ml-2 text-muted-foreground whitespace-nowrap">
                    {f.unit}
                  </span>
                )}
              </div>
            </div>
          ))}

        {(isArea ||
          isVolume ||
          isLength) && (
          <div className="flex flex-col gap-1">
            <label className="text-xs text-muted-foreground">
              Jumlah
            </label>

            <div className="flex items-center border rounded bg-muted overflow-hidden">
              <input
                readOnly
                value={calcAmount.toLocaleString(
                  "id-ID",
                  {
                    maximumFractionDigits: 4,
                  }
                )}
                className="w-full py-2 px-2 bg-transparent outline-none font-semibold"
              />

              <div className="px-3 h-full flex items-center border-l text-xs text-muted-foreground whitespace-nowrap">
                {String(
                  resultUnit
                ).toUpperCase()}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* QTY */}
      {fields
        .filter((f) => f.key === "qty")
        .map((f) => (
          <div
            key={f.key}
            className="grid grid-cols-2 gap-3 max-w-[320px]"
          >
            <div className="flex flex-col gap-1">
              <label className="text-xs text-muted-foreground">
                {f.label}
              </label>

              <div className="flex items-center border rounded px-2">
                <input
                  type="number"
                  min={0}
                  value={values[f.key] ?? ""}
                  onChange={(e) =>
                    onChange({
                      ...values,
                      [f.key]:
                        Number(
                          e.target.value
                        ) || 0,
                    })
                  }
                  className="w-full py-2 bg-transparent outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-muted-foreground">
                Satuan
              </label>

              <div className="flex items-center border rounded px-2 bg-muted h-[42px]">
                <span className="text-sm font-medium">
                  {qtyUnit}
                </span>
              </div>
            </div>
          </div>
        ))}
    </div>
  );
}