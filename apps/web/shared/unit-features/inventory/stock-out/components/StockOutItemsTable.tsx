//===================================================================
// apps\web\shared\unit-features\inventory\stock-out\components\StockOutItemsTable.tsx
//===================================================================

"use client";

import {
  ArrowLeft,
  Boxes,
  Calculator,
  ClipboardList,
  DollarSign,
  Hash,
  Layers3,
  Package,
  Ruler,
  Save,
  Trash2,
} from "lucide-react";

import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import TextInput from "@/components/ui/forms/TextInput";

import type {
  StockOutFormItem,
} from "../types/stock-out.types";

interface StockOutItemsTableProps {
  items: StockOutFormItem[];
  totalQuantity: number;

  onRemove: (
    id: string
  ) => void;

  onQuantityChange: (
    id: string,
    quantity: number
  ) => void;

  onCostChange: (
    id: string,
    costPerUnit: number
  ) => void;

  submitting?: boolean;
  disabled?: boolean;

  onCancel: () => void;
  onSave: () => void;
}

export default function StockOutItemsTable({
  items,
  totalQuantity,
  onRemove,
  onQuantityChange,
  onCostChange,
  submitting = false,
  disabled = false,
  onCancel,
  onSave,
}: StockOutItemsTableProps) {
  const totalCost = items.reduce(
    (sum, item) => {
      const costPerUnit =
        Number(
          item.cost_per_unit ?? 0
        );

      const quantity =
        Number(
          item.quantity ?? 0
        );

      return (
        sum +
        costPerUnit *
          quantity
      );
    },
    0
  );

  return (
    <>
      <GlassCard
        className="
          overflow-hidden
          rounded-3xl
          p-0
        "
      >
        {/* ======================================================
            HEADER
        ====================================================== */}

        <div
          className="
            flex
            items-center
            justify-between
            border-b
            border-[var(--border-soft)]
            px-6
            py-5
          "
        >
          <div className="flex items-start gap-3">
            <div
              className="
                flex
                h-9
                w-9
                items-center
                justify-center
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                text-[var(--brand-primary)]
              "
            >
              <ClipboardList
                size={17}
              />
            </div>

            <div>
              <h3
                className="
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Daftar Item
              </h3>

              <p
                className="
                  mt-0.5
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                {items.length
                  ? `${items.length} item dalam pengeluaran`
                  : "Belum ada item"}
              </p>
            </div>
          </div>
        </div>

        {/* ======================================================
            EMPTY
        ====================================================== */}

        {items.length === 0 ? (
          <div className="px-6 py-10">
            <EmptyState
              variant="compact"
              icon={
                <div
                  className="
                    flex
                    h-12
                    w-12
                    items-center
                    justify-center
                    rounded-2xl
                    bg-[var(--surface-soft)]
                    text-[var(--text-soft)]
                  "
                >
                  <Boxes
                    size={20}
                  />
                </div>
              }
              title="Belum ada item"
              description="Pilih produk untuk menambahkan barang ke transaksi."
            />
          </div>
        ) : (
          <>
            {/* ==================================================
                TABLE
            ================================================== */}

            <div className="overflow-x-auto">
              <table
                className="
                  w-full
                  min-w-[1250px]
                  text-left
                "
              >
                <thead>
                  <tr
                    className="
                      border-b
                      border-[var(--border-soft)]
                      bg-[var(--surface-soft)]
                    "
                  >
                    <th className="w-[70px] px-4 py-3">
                      <div
                        className="
                          flex
                          items-center
                          gap-2
                          text-[11px]
                          font-semibold
                          uppercase
                          tracking-wide
                          text-[var(--text-soft)]
                        "
                      >
                        <Hash size={14} />
                        No.
                      </div>
                    </th>

                    <th className="min-w-[220px] px-4 py-3">
                      <div
                        className="
                          flex
                          items-center
                          gap-2
                          text-[11px]
                          font-semibold
                          uppercase
                          tracking-wide
                          text-[var(--text-soft)]
                        "
                      >
                        <Package size={14} />
                        Nama Produk
                      </div>
                    </th>

                    <th className="min-w-[160px] px-4 py-3">
                      <div
                        className="
                          flex
                          items-center
                          gap-2
                          text-[11px]
                          font-semibold
                          uppercase
                          tracking-wide
                          text-[var(--text-soft)]
                        "
                      >
                        <Layers3 size={14} />
                        Variant
                      </div>
                    </th>

                    <th className="min-w-[150px] px-4 py-3">
                      <div
                        className="
                          flex
                          items-center
                          gap-2
                          text-[11px]
                          font-semibold
                          uppercase
                          tracking-wide
                          text-[var(--text-soft)]
                        "
                      >
                        <Ruler size={14} />
                        Satuan Dasar
                      </div>
                    </th>

                    <th className="min-w-[190px] px-4 py-3">
                      <div
                        className="
                          flex
                          items-center
                          gap-2
                          text-[11px]
                          font-semibold
                          uppercase
                          tracking-wide
                          text-[var(--text-soft)]
                        "
                      >
                        <Boxes size={14} />
                        Stock Tersedia
                      </div>
                    </th>

                    <th className="min-w-[200px] px-4 py-3">
                      <div
                        className="
                          flex
                          items-center
                          gap-2
                          text-[11px]
                          font-semibold
                          uppercase
                          tracking-wide
                          text-[var(--text-soft)]
                        "
                      >
                        <DollarSign
                          size={14}
                        />
                        Harga Modal
                      </div>
                    </th>

                    <th className="min-w-[190px] px-4 py-3">
                      <div
                        className="
                          flex
                          items-center
                          gap-2
                          text-[11px]
                          font-semibold
                          uppercase
                          tracking-wide
                          text-[var(--text-soft)]
                        "
                      >
                        <Boxes size={14} />
                        Quantity Stock-Out
                      </div>
                    </th>

                    <th className="min-w-[190px] px-4 py-3 text-right">
                      <div
                        className="
                          flex
                          items-center
                          justify-end
                          gap-2
                          text-[11px]
                          font-semibold
                          uppercase
                          tracking-wide
                          text-[var(--text-soft)]
                        "
                      >
                        <Calculator
                          size={14}
                        />
                        Total Harga
                      </div>
                    </th>

                    <th className="w-[60px] px-4 py-3" />
                  </tr>
                </thead>

                <tbody>
                  {items.map(
                    (
                      item,
                      index
                    ) => {
                      const costPerUnit =
                        Number(
                          item.cost_per_unit ??
                            0
                        );

                      const quantity =
                        Number(
                          item.quantity ??
                            0
                        );

                      const availableQuantity =
                        Number(
                          item.available_quantity ??
                            0
                        );

                      const itemTotal =
                        costPerUnit *
                        quantity;

                      const exceedsStock =
                        quantity >
                        availableQuantity;

                      return (
                        <tr
                          key={
                            item.id
                          }
                          className="
                            border-b
                            border-[var(--border-soft)]
                            last:border-0
                            transition-colors
                            hover:bg-[var(--surface-soft)]
                          "
                        >
                          {/* NO */}

                          <td className="px-4 py-4">
                            <div
                              className="
                                flex
                                items-center
                                gap-2
                                text-sm
                                font-semibold
                                text-[var(--fg)]
                              "
                            >
                              <Hash
                                size={15}
                                className="
                                  text-[var(--brand-primary)]
                                "
                              />

                              {index +
                                1}
                            </div>
                          </td>

                          {/* PRODUK */}

                          <td className="px-4 py-4">
                            <div
                              className="
                                flex
                                items-center
                                gap-2
                              "
                            >
                              <Package
                                size={15}
                                className="
                                  shrink-0
                                  text-[var(--brand-primary)]
                                "
                              />

                              <div>
                                <span
                                  className="
                                    text-sm
                                    font-medium
                                    text-[var(--fg)]
                                  "
                                >
                                  {
                                    item.product_name
                                  }
                                </span>

                                {item.product_barcode && (
                                  <p
                                    className="
                                      mt-0.5
                                      text-xs
                                      text-[var(--text-soft)]
                                    "
                                  >
                                    {
                                      item.product_barcode
                                    }
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* VARIANT */}

                          <td className="px-4 py-4">
                            <div className="flex items-center gap-2">
                              <Layers3
                                size={15}
                                className="
                                  shrink-0
                                  text-[var(--brand-primary)]
                                "
                              />

                              <span
                                className="
                                  text-sm
                                  text-[var(--fg)]
                                "
                              >
                                {
                                  item.variant_name ||
                                  "-"
                                }
                              </span>
                            </div>
                          </td>

                          {/* SATUAN */}

                          <td className="px-4 py-4">
                            <div className="flex items-center gap-2">
                              <Ruler
                                size={15}
                                className="
                                  shrink-0
                                  text-[var(--brand-primary)]
                                "
                              />

                              <span
                                className="
                                  text-sm
                                  text-[var(--fg)]
                                "
                              >
                                {
                                  item.unit_name ||
                                  item.unit_symbol ||
                                  "-"
                                }
                              </span>
                            </div>
                          </td>

                          {/* STOCK TERSEDIA */}

                          <td className="px-4 py-4">
                            <div className="flex items-center gap-2">
                              <Boxes
                                size={15}
                                className="
                                  shrink-0
                                  text-[var(--brand-primary)]
                                "
                              />

                              <span
                                className={`
                                  text-sm
                                  font-semibold
                                  ${
                                    availableQuantity <=
                                    0
                                      ? "text-red-500"
                                      : "text-[var(--fg)]"
                                  }
                                `}
                              >
                                {availableQuantity.toLocaleString(
                                  "id-ID"
                                )}
                              </span>
                            </div>
                          </td>

                          {/* HARGA MODAL */}

                          <td className="px-4 py-3">
                            <TextInput
                              value={
                                costPerUnit
                              }
                              format="thousand"
                              className="text-right"
                              prefix="Rp"
                              icon={
                                <DollarSign
                                  size={16}
                                />
                              }
                              size="sm"
                              disabled={
                                submitting
                              }
                              onValueChange={(
                                value
                              ) => {
                                onCostChange(
                                  item.id,
                                  Number(
                                    value ||
                                      0
                                  )
                                );
                              }}
                            />
                          </td>

                          {/* QUANTITY STOCK OUT */}

                          <td className="px-4 py-3">
                            <TextInput
                              value={
                                quantity
                              }
                              format="thousand"
                              className="text-right"
                              icon={
                                <Boxes
                                  size={16}
                                />
                              }
                              size="sm"
                              disabled={
                                submitting
                              }
                              onValueChange={(
                                value
                              ) => {
                                onQuantityChange(
                                  item.id,
                                  Math.max(
                                    1,
                                    Number(
                                      value ||
                                        0
                                    )
                                  )
                                );
                              }}
                            />

                            {exceedsStock && (
                              <p
                                className="
                                  mt-1
                                  text-[11px]
                                  font-medium
                                  text-red-500
                                "
                              >
                                Melebihi stock tersedia
                              </p>
                            )}
                          </td>

                          {/* TOTAL HARGA */}

                          <td className="px-4 py-4 text-right">
                            <div
                              className="
                                flex
                                items-center
                                justify-end
                                gap-2
                              "
                            >
                              <Calculator
                                size={15}
                                className="
                                  text-[var(--brand-primary)]
                                "
                              />

                              <span
                                className="
                                  text-sm
                                  font-semibold
                                  text-[var(--fg)]
                                "
                              >
                                Rp{" "}
                                {itemTotal.toLocaleString(
                                  "id-ID"
                                )}
                              </span>
                            </div>
                          </td>

                          {/* DELETE */}

                          <td className="px-4 py-4 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                onRemove(
                                  item.id
                                )
                              }
                              disabled={
                                submitting
                              }
                              className="
                                inline-flex
                                h-9
                                w-9
                                items-center
                                justify-center
                                rounded-lg
                                text-[var(--text-soft)]
                                transition
                                hover:bg-red-50
                                hover:text-red-500
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                              "
                              aria-label={`Hapus ${item.product_name}`}
                            >
                              <Trash2
                                size={15}
                              />
                            </button>
                          </td>
                        </tr>
                      );
                    }
                  )}
                </tbody>
              </table>
            </div>

            {/* ==================================================
                FOOTER
            ================================================== */}

            <div
              className="
                flex
                items-center
                justify-between
                border-t
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-6
                py-5
              "
            >
              <div>
                <div className="flex items-center gap-2">
                  <ClipboardList
                    size={14}
                    className="
                      text-[var(--brand-primary)]
                    "
                  />

                  <p
                    className="
                      text-[11px]
                      font-medium
                      uppercase
                      tracking-wide
                      text-[var(--text-soft)]
                    "
                  >
                    Total Item
                  </p>
                </div>

                <p
                  className="
                    mt-1
                    text-xl
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  {items.length.toLocaleString(
                    "id-ID"
                  )}
                </p>
              </div>

              <div className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <Boxes
                    size={14}
                    className="
                      text-[var(--brand-primary)]
                    "
                  />

                  <p
                    className="
                      text-[11px]
                      font-medium
                      uppercase
                      tracking-wide
                      text-[var(--text-soft)]
                    "
                  >
                    Total Quantity
                  </p>
                </div>

                <p
                  className="
                    mt-1
                    text-xl
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  {totalQuantity.toLocaleString(
                    "id-ID"
                  )}
                </p>
              </div>

              <div className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <Calculator
                    size={14}
                    className="
                      text-[var(--brand-primary)]
                    "
                  />

                  <p
                    className="
                      text-[11px]
                      font-medium
                      uppercase
                      tracking-wide
                      text-[var(--text-soft)]
                    "
                  >
                    Total Harga
                  </p>
                </div>

                <p
                  className="
                    mt-1
                    text-xl
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  Rp{" "}
                  {totalCost.toLocaleString(
                    "id-ID"
                  )}
                </p>
              </div>
            </div>
          </>
        )}
      </GlassCard>

      {/* ============================================================
          STICKY ACTIONS
      ============================================================ */}

      <StickyActionCard
        icon={
          <Save
            size={16}
            strokeWidth={1.8}
          />
        }
        title="Simpan Stock Out"
        description="Simpan pengeluaran barang baru ke dalam inventory."
        action={
          <div className="flex items-center gap-2">
            <ActionButton
              variant="secondary"
              icon={
                <ArrowLeft
                  size={17}
                />
              }
              onClick={onCancel}
              disabled={
                submitting
              }
            >
              Batal
            </ActionButton>

            <ActionButton
              variant="primary"
              icon={
                <Save
                  size={17}
                />
              }
              loading={
                submitting
              }
              onClick={onSave}
              disabled={
                disabled ||
                submitting
              }
            >
              Simpan Stock Out
            </ActionButton>
          </div>
        }
      />
    </>
  );
}