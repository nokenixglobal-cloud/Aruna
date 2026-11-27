//===============================================================================
// apps\web\shared\unit-features\assembled-products\form\AssembledProductMaterialForm.tsx
//===============================================================================

"use client";

import {
  Banknote,
  Calculator,
  Coins,
  Package,
  Plus,
  Ruler,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import IconAction from "@/components/ui/buttons/IconAction";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import GlassCard from "@/components/ui/cards/GlassCard";
import IconWrapper from "@/components/ui/common/IconWrapper";

/* ============================================================
   TYPES
============================================================ */

export type AssembledProductMaterialRow = {
  id?: string;

  stock_id?: string | null;

  product_id?: string | null;
  variant_id?: string | null;

  selected_unit_id?: string | null;

  unit_name?: string | null;

  coefficient: number;
  unit_price: number;

  product_name?: string | null;
  variant_name?: string | null;
};

type MaterialItem = {
  id: string;
  name: string;

  product_id?: string | null;
  variant_id?: string | null;

  price?: number | null;
  unit_name?: string | null;

  units?: {
    unit_id: string;
    name: string;
    symbol?: string | null;
    conversion?: number | null;
    price?: number | null;
    is_base?: boolean;
  }[];
  weight?: number | null;
};

type AssembledProductMaterialFormProps = {
  materials: AssembledProductMaterialRow[];

  materialItems: MaterialItem[];

  materialSubtotal: number;

  onAddMaterial: () => void;

  onRemoveMaterial: (
    index: number,
  ) => void;

  onUpdateMaterial: (
    index: number,
    data: Partial<AssembledProductMaterialRow>,
  ) => void;
};

/* ============================================================
   FORMAT
============================================================ */

function formatCurrency(
  value: number,
) {
  return `Rp ${Number(
    value || 0,
  ).toLocaleString("id-ID")}`;
}

function formatNumber(
  value: number,
) {
  return Number(
    value || 0,
  ).toLocaleString(
    "id-ID",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  );
}

/* ============================================================
   MAIN
============================================================ */

export default function AssembledProductMaterialForm({
  materials,
  materialItems,
  materialSubtotal,
  onAddMaterial,
  onRemoveMaterial,
  onUpdateMaterial,
}: AssembledProductMaterialFormProps) {
  let missingWeight = false;
  const totalWeightKg = materials.reduce((total, row) => {
    const selected = materialItems.find(
      (item) => String(item.id) === String(row.variant_id ?? row.product_id ?? ""),
    );
    const selectedUnit = selected?.units?.find(
      (unit) => String(unit.unit_id) === String(row.selected_unit_id ?? "") ||
        String(unit.name).trim().toLowerCase() === String(row.unit_name ?? "").trim().toLowerCase() ||
        String(unit.symbol ?? "").trim().toLowerCase() === String(row.unit_name ?? "").trim().toLowerCase(),
    );
    const baseWeight = Number(selected?.weight ?? 0);
    const conversion = Number(selectedUnit?.conversion ?? 1);
    const quantity = Number(row.coefficient ?? 0);

    if (selected && (!Number.isFinite(baseWeight) || baseWeight <= 0)) {
      missingWeight = true;
    }

    if (!Number.isFinite(baseWeight) || !Number.isFinite(conversion) || !Number.isFinite(quantity)) {
      return total;
    }

    return total + baseWeight * conversion * quantity;
  }, 0);

  return (
    <GlassCard
      className="
        overflow-hidden
        rounded-3xl
        p-6
        md:p-8
      "
    >
      <div className="space-y-6">

        {/* ============================================================
            HEADER
        ============================================================ */}

        <div>
          <div className="flex items-center gap-3">
            <IconWrapper
              icon={Calculator}
              variant="primary"
              size={18}
              className="h-9 w-9 rounded-xl"
            />

            <h2 className="text-base font-semibold text-[var(--fg)]">
              Bahan & Perhitungan RAB
            </h2>
          </div>

          <p className="mt-2 text-xs leading-5 text-[var(--text-soft)]">
            Susun material yang digunakan dan hitung subtotal
            bahan secara otomatis.
          </p>
        </div>

        {/* ============================================================
            TABLE HEADER
        ============================================================ */}

        <div
          className="
            hidden
            grid-cols-12
            gap-3
            border-b
            border-[var(--border-soft)]
            pb-3
            text-[11px]
            font-semibold
            uppercase
            tracking-[0.08em]
            text-[var(--text-soft)]
            lg:grid
          "
        >
          <div className="col-span-4 flex items-center gap-2">
            <Package size={14} />
            <span>Item Bahan</span>
          </div>

          <div className="col-span-2 flex items-center gap-2">
            <Calculator size={14} />
            <span>Koefisien</span>
          </div>

          <div className="col-span-2 flex items-center gap-2">
            <Ruler size={14} />
            <span>Satuan</span>
          </div>

          <div className="col-span-2 flex items-center gap-2">
            <Banknote size={14} />
            <span>Harga Satuan</span>
          </div>

          <div className="col-span-1 flex items-center justify-end gap-2">
            <Coins size={14} />
            <span>Total</span>
          </div>

          <div className="col-span-1" />
        </div>

        {/* ============================================================
            MATERIAL ROWS
        ============================================================ */}

        <div className="space-y-3">
          {materials.map(
            (row, index) => {
              const rowTotal =
                Number(
                  row.coefficient || 0,
                ) *
                Number(
                  row.unit_price || 0,
                );

              return (
                <div
                  key={
                    row.id ??
                    `material-${index}`
                  }
                  className="
                    rounded-2xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface-soft)]
                    p-4
                    transition-colors
                    hover:border-[var(--brand-primary-soft)]
                  "
                >
                  <div
                    className="
                      grid
                      gap-4
                      lg:grid-cols-12
                      lg:items-center
                    "
                  >

                    {/* ==================================================
                        ITEM BAHAN
                    ================================================== */}

                    <div className="lg:col-span-4">
                      <MobileFieldLabel
                        icon={Package}
                        label="Item Bahan"
                      />

                      <SearchableSelect
                        items={materialItems}
                        value={
                          row.variant_id ??
                          row.product_id ??
                          ""
                        }
                        valueKey="id"
                        labelKey="name"
                        placeholder="Pilih bahan..."
                        searchPlaceholder="Cari bahan..."
                        emptyMessage="Bahan tidak ditemukan"
                        icon={
                          <Package size={17} />
                        }
                        onChange={(
                          value,
                          data: MaterialItem,
                        ) => {
                          const units =
                            Array.isArray(
                              data?.units,
                            )
                              ? data.units
                              : [];

                          const defaultUnit =
                            units.find(
                              (
                                unit,
                              ) =>
                                unit.is_base ===
                                true,
                            ) ??
                            units[0];

                          onUpdateMaterial(
                            index,
                            {
                              stock_id:
                                String(
                                  value,
                                ),

                              product_id:
                                data?.product_id ??
                                null,

                              variant_id:
                                data?.variant_id ??
                                null,

                              selected_unit_id:
                                defaultUnit?.unit_id ??
                                null,

                              unit_name:
                                defaultUnit?.name ??
                                data?.unit_name ??
                                "",

                              unit_price:
                                Number(
                                  defaultUnit?.price ??
                                  data?.price ??
                                  0,
                                ),
                            },
                          );
                        }}
                      />
                    </div>

                    {/* ==================================================
                        KOEFISIEN
                    ================================================== */}

                    <div className="lg:col-span-2">
                      <MobileFieldLabel
                        icon={Calculator}
                        label="Koefisien"
                      />

                      <TextInput
                        format="decimal2"
                        value={
                          row.coefficient
                        }
                        placeholder="Masukkan koefisien..."
                        icon={
                          <Calculator
                            size={17}
                          />
                        }
                        className="text-right"
                        onChange={(
                          value,
                        ) => {
                          const numericValue =
                            Number(
                              String(
                                value ?? "",
                              ).replace(
                                /,/g,
                                "",
                              ),
                            );

                          onUpdateMaterial(
                            index,
                            {
                              coefficient:
                                Number.isFinite(
                                  numericValue,
                                )
                                  ? Math.max(
                                      0,
                                      numericValue,
                                    )
                                  : 0,
                            },
                          );
                        }}
                      />
                    </div>

                    {/* ==================================================
                        SATUAN
                    ================================================== */}

                    <div className="lg:col-span-2">
                      <MobileFieldLabel
                        icon={Ruler}
                        label="Satuan"
                      />

                      {(() => {
                        const selectedMaterial =
                          materialItems.find(
                            (item) =>
                              String(
                                item.id,
                              ) ===
                              String(
                                row.variant_id ??
                                row.product_id ??
                                "",
                              ),
                          );

                        const unitOptions =
                          Array.isArray(
                            selectedMaterial?.units,
                          )
                            ? selectedMaterial.units.map(
                                (
                                  unit,
                                ) => ({
                                  ...unit,
                                  id: String(
                                    unit.unit_id,
                                  ),
                                  label:
                                    `${unit.name}${
                                      unit.symbol
                                        ? ` (${unit.symbol})`
                                        : ""
                                    }`,
                                }),
                              )
                            : [];

                        const selectedUnitId =
                          row.selected_unit_id ??
                          unitOptions.find(
                            (unit) =>
                              String(unit.name).trim() ===
                                String(row.unit_name ?? "").trim() ||
                              String(unit.symbol ?? "").trim() ===
                                String(row.unit_name ?? "").trim(),
                          )?.id ??
                          "";                            
                        return (
                          <SearchableSelect
                            items={
                              unitOptions
                            }
                            value={selectedUnitId}
                            valueKey="id"
                            labelKey="label"
                            placeholder="Pilih satuan..."
                            searchPlaceholder="Cari satuan..."
                            emptyMessage="Satuan tidak tersedia"
                            icon={
                              <Ruler
                                size={17}
                              />
                            }
                            disabled={
                              !selectedMaterial ||
                              unitOptions.length <=
                                1
                            }
                            onChange={(
                              value,
                              data,
                            ) =>
                              onUpdateMaterial(
                                index,
                                {
                                  selected_unit_id:
                                    String(
                                      value,
                                    ),

                                  unit_name:
                                    data?.name ??
                                    data?.symbol ??
                                    "",

                                  unit_price:
                                    Number(
                                      data?.price ??
                                      0,
                                    ),
                                },
                              )
                            }
                          />
                        );
                      })()}
                    </div>

                    {/* ==================================================
                        HARGA SATUAN
                    ================================================== */}

                    <div className="lg:col-span-2">
                      <MobileFieldLabel
                        icon={Banknote}
                        label="Harga Satuan"
                      />

                      <TextInput
                        format="decimal2"
                        value={
                          row.unit_price
                        }
                        placeholder="Harga satuan..."
                        icon={
                          <Banknote
                            size={17}
                          />
                        }
                        prefix="Rp"
                        className="text-right"
                        disabled
                      />
                    </div>

                    {/* ==================================================
                        TOTAL
                    ================================================== */}

                    <div
                      className="
                        flex
                        items-center
                        justify-between
                        gap-3
                        lg:col-span-2
                        lg:justify-end
                      "
                    >
                      <div
                        className="
                          flex
                          min-h-10
                          items-center
                          gap-2
                          text-sm
                          font-semibold
                          text-[var(--fg)]
                        "
                      >
                        <IconWrapper
                          icon={
                            Calculator
                          }
                          variant="primary"
                          size={16}
                          className="
                            h-8
                            w-8
                            rounded-lg
                          "
                        />

                        <span>
                          {formatNumber(
                            rowTotal,
                          )}
                        </span>
                      </div>

                      <IconAction
                        variant="delete"
                        style="ghost"
                        size="sm"
                        title="Hapus material"
                        onClick={() =>
                          onRemoveMaterial(
                            index,
                          )
                        }
                        disabled={
                          materials.length <=
                          1
                        }
                      />
                    </div>
                  </div>
                </div>
              );
            },
          )}
        </div>

        {/* ============================================================
            FOOTER
        ============================================================ */}

        <div
          className="
            flex
            flex-col
            gap-4
            border-t
            border-[var(--border-soft)]
            pt-5
            md:flex-row
            md:items-center
            md:justify-between
          "
        >
          <ActionButton
            variant="outline"
            icon={<Plus size={16} />}
            onClick={onAddMaterial}
          >
            Tambah Material
          </ActionButton>

          <div className="grid w-full gap-3 sm:grid-cols-2 md:w-auto md:min-w-[520px]">
            <div className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <IconWrapper icon={Package} variant="primary" size={16} className="h-8 w-8 shrink-0 rounded-lg" />
                <span className="text-xs font-medium text-[var(--text-soft)]">Berat Total Rakitan</span>
              </div>
              <span className="whitespace-nowrap text-base font-semibold tabular-nums text-[var(--fg)]">{missingWeight ? "Lengkapi berat bahan" : `${totalWeightKg.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kg`}</span>
            </div>
            <div className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <IconWrapper icon={Calculator} variant="primary" size={16} className="h-8 w-8 shrink-0 rounded-lg" />
                <span className="whitespace-nowrap text-xs font-medium text-[var(--text-soft)]">Subtotal Material</span>
              </div>
              <span className="whitespace-nowrap text-base font-semibold text-[var(--fg)]">{formatNumber(materialSubtotal)}</span>
            </div>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

/* ============================================================
   MOBILE FIELD LABEL
============================================================ */

function MobileFieldLabel({
  icon: Icon,
  label,
}: {
  icon: typeof Package;
  label: string;
}) {
  return (
    <label
      className="
        mb-2
        flex
        items-center
        gap-1.5
        text-[11px]
        font-medium
        uppercase
        tracking-[0.08em]
        text-[var(--text-soft)]
        lg:hidden
      "
    >
      <Icon size={13} />
      <span>{label}</span>
    </label>
  );
}
