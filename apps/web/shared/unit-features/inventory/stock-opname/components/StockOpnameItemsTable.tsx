//=================================================================================
// apps/web/shared/unit-features/inventory/stock-opname/components/StockOpnameItemsTable.tsx
//=================================================================================

"use client";

import {
  Boxes,
  ClipboardCheck,
  ClipboardList,
  Hash,
  Layers3,
  Package,
  Ruler,
  StickyNote,
  Trash2,
} from "lucide-react";

import EmptyState from "@/components/ui/common/EmptyState";
import GlassCard from "@/components/ui/cards/GlassCard";
import TextInput from "@/components/ui/forms/TextInput";
import IconAction from "@/components/ui/buttons/IconAction";

import type {
  StockOpnameFormItem,
} from "../types/stock-opname.types";

interface StockOpnameItemsTableProps {
  items: StockOpnameFormItem[];

  onRemove: (
    id: string,
  ) => void;

  onCountedQuantityChange: (
    id: string,
    value: number,
  ) => void;

  onNoteChange?: (
    id: string,
    value: string,
  ) => void;

  submitting?: boolean;
  disabled?: boolean;
}

// ============================================================================
// HELPERS
// ============================================================================

const formatNumber = (
  value: number,
) =>
  new Intl.NumberFormat(
    "id-ID",
    {
      maximumFractionDigits: 3,
    },
  ).format(
    Number.isFinite(value)
      ? value
      : 0,
  );

const getDifferenceClass = (
  difference: number,
) => {
  if (difference > 0) {
    return "text-emerald-600 dark:text-emerald-400";
  }

  if (difference < 0) {
    return "text-red-600 dark:text-red-400";
  }

  return "text-[var(--text-soft)]";
};

// ============================================================================
// COMPONENT
// ============================================================================

export default function StockOpnameItemsTable({
  items,
  onRemove,
  onCountedQuantityChange,
  onNoteChange,
  submitting = false,
  disabled = false,
}: StockOpnameItemsTableProps) {
  // ==========================================================================
  // COUNTED QUANTITY
  // ==========================================================================

  const handleCountedChange = (
    id: string,
    value: string,
  ) => {
    const parsed =
      Number(value);

    onCountedQuantityChange(
      id,
      Number.isFinite(parsed)
        ? Math.max(0, parsed)
        : 0,
    );
  };

  const decreaseCounted = (
    item: StockOpnameFormItem,
  ) => {
    const current =
      Number(
        item.counted_qty ?? 0,
      );

    onCountedQuantityChange(
      item.id,
      Math.max(
        0,
        current - 1,
      ),
    );
  };

  const increaseCounted = (
    item: StockOpnameFormItem,
  ) => {
    const current =
      Number(
        item.counted_qty ?? 0,
      );

    onCountedQuantityChange(
      item.id,
      current + 1,
    );
  };

  // ==========================================================================
  // RENDER
  // ==========================================================================

  return (
    <GlassCard
      className="
        overflow-hidden
        rounded-3xl
        p-0
      "
    >
      {/* ====================================================================
          HEADER
      ==================================================================== */}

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
            <ClipboardCheck
              size={17}
            />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[var(--fg)]">
              Daftar Item Stock Opname
            </h3>

            <p className="mt-0.5 text-xs text-[var(--text-soft)]">
              {items.length > 0
                ? `${items.length} item yang akan dihitung`
                : "Belum ada item"}
            </p>
          </div>
        </div>

        {items.length > 0 && (
          <div
            className="
              rounded-full
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-3
              py-1.5
              text-xs
              font-medium
              text-[var(--text-soft)]
            "
          >
            {items.length.toLocaleString(
              "id-ID",
            )}{" "}
            Item
          </div>
        )}
      </div>

      {/* ====================================================================
          EMPTY
      ==================================================================== */}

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
                <Boxes size={20} />
              </div>
            }
            title="Belum ada item"
            description="Pilih produk pada bagian tambah item untuk memasukkannya ke dalam stock opname."
          />
        </div>
      ) : (
        /* ==================================================================
            TABLE
        ================================================================== */

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1250px] text-left">
            <thead>
              <tr
                className="
                  border-b
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                "
              >
                {/* No */}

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

                {/* Produk */}

                <th className="min-w-[230px] px-4 py-3">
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

                {/* Variant */}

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

                {/* Satuan */}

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

                {/* Stock Sistem */}

                <th className="min-w-[170px] px-4 py-3 text-right">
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
                    <ClipboardList size={14} />
                    Stock Sistem
                  </div>
                </th>

                {/* Stock Fisik */}

                <th className="min-w-[230px] px-4 py-3">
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
                    <Boxes size={14} />
                    Stock Fisik
                  </div>
                </th>

                {/* Selisih */}

                <th className="min-w-[150px] px-4 py-3 text-right">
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
                    <ClipboardCheck size={14} />
                    Selisih
                  </div>
                </th>

                {/* Catatan */}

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
                    <StickyNote size={14} />
                    Catatan
                  </div>
                </th>

                {/* Action */}

                <th className="w-[90px] px-4 py-3" />
              </tr>
            </thead>

            <tbody>
              {items.map(
                (item, index) => {
                  const systemQty =
                    Number(
                      item.system_qty ?? 0,
                    );

                  const countedQty =
                    Number(
                      item.counted_qty ?? 0,
                    );

                  const difference =
                    countedQty -
                    systemQty;

                  return (
                    <tr
                      key={item.id}
                      className="
                        border-b
                        border-[var(--border-soft)]
                        last:border-0
                        transition-colors
                        hover:bg-[var(--surface-soft)]
                      "
                    >
                      {/* ====================================================
                          NO
                      ==================================================== */}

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
                            className="text-[var(--brand-primary)]"
                          />

                          {index + 1}
                        </div>
                      </td>

                      {/* ====================================================
                          PRODUK
                      ==================================================== */}

                      <td className="px-4 py-4">
                        <div className="flex items-start gap-2">
                          <Package
                            size={15}
                            className="
                              mt-0.5
                              shrink-0
                              text-[var(--brand-primary)]
                            "
                          />

                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[var(--fg)]">
                              {item.product_name ||
                                "-"}
                            </p>

                            {item.product_barcode && (
                              <p className="mt-1 text-xs text-[var(--text-soft)]">
                                Barcode:{" "}
                                {
                                  item.product_barcode
                                }
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* ====================================================
                          VARIANT
                      ==================================================== */}

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <Layers3
                            size={15}
                            className="shrink-0 text-[var(--brand-primary)]"
                          />

                          <span className="text-sm text-[var(--fg)]">
                            {item.variant_name ||
                              "-"}
                          </span>
                        </div>
                      </td>

                      {/* ====================================================
                          SATUAN DASAR
                      ==================================================== */}

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <Ruler
                            size={15}
                            className="shrink-0 text-[var(--brand-primary)]"
                          />

                          <div>
                            <p className="text-sm text-[var(--fg)]">
                              {item.unit_name ||
                                item.unit_symbol ||
                                "-"}
                            </p>

                            {item.unit_barcode && (
                              <p className="mt-1 text-xs text-[var(--text-soft)]">
                                {
                                  item.unit_barcode
                                }
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* ====================================================
                          STOCK SISTEM
                      ==================================================== */}

                      <td className="px-4 py-4 text-right">
                        <div
                          className="
                            inline-flex
                            items-center
                            justify-end
                            gap-2
                            rounded-lg
                            bg-[var(--surface-soft)]
                            px-3
                            py-2
                          "
                        >
                          <ClipboardList
                            size={14}
                            className="text-[var(--brand-primary)]"
                          />

                          <span className="text-sm font-semibold text-[var(--fg)]">
                            {formatNumber(
                              systemQty,
                            )}
                          </span>
                        </div>
                      </td>

                      {/* ====================================================
                          STOCK FISIK
                      ==================================================== */}

                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            disabled={
                              disabled ||
                              submitting ||
                              countedQty <= 0
                            }
                            onClick={() =>
                              decreaseCounted(
                                item,
                              )
                            }
                            className="
                              flex
                              h-9
                              w-9
                              shrink-0
                              items-center
                              justify-center
                              rounded-lg
                              border
                              border-[var(--border-soft)]
                              bg-[var(--surface-soft)]
                              text-[var(--text-soft)]
                              transition
                              hover:border-red-200
                              hover:bg-red-50
                              hover:text-red-500
                              disabled:cursor-not-allowed
                              disabled:opacity-40
                            "
                            aria-label={`Kurangi stock fisik ${item.product_name}`}
                          >
                            <span className="text-lg leading-none">
                              −
                            </span>
                          </button>

                          <TextInput
                            value={countedQty}
                            format="thousand"
                            className="text-right"
                            icon={
                              <Boxes size={16} />
                            }
                            size="sm"
                            disabled={
                              disabled ||
                              submitting
                            }
                            onValueChange={(
                              value,
                            ) =>
                              handleCountedChange(
                                item.id,
                                String(
                                  value ?? "",
                                ),
                              )
                            }
                          />

                          <button
                            type="button"
                            disabled={
                              disabled ||
                              submitting
                            }
                            onClick={() =>
                              increaseCounted(
                                item,
                              )
                            }
                            className="
                              flex
                              h-9
                              w-9
                              shrink-0
                              items-center
                              justify-center
                              rounded-lg
                              border
                              border-[var(--border-soft)]
                              bg-[var(--surface-soft)]
                              text-[var(--text-soft)]
                              transition
                              hover:border-emerald-200
                              hover:bg-emerald-50
                              hover:text-emerald-600
                              disabled:cursor-not-allowed
                              disabled:opacity-40
                            "
                            aria-label={`Tambah stock fisik ${item.product_name}`}
                          >
                            <span className="text-lg leading-none">
                              +
                            </span>
                          </button>
                        </div>
                      </td>

                      {/* ====================================================
                          SELISIH
                      ==================================================== */}

                      <td className="px-4 py-4 text-right">
                        <div
                          className={`
                            inline-flex
                            min-w-[90px]
                            items-center
                            justify-end
                            gap-1.5
                            rounded-lg
                            px-3
                            py-2
                            text-sm
                            font-bold
                            ${
                              difference > 0
                                ? "bg-emerald-50 dark:bg-emerald-950/20"
                                : difference < 0
                                  ? "bg-red-50 dark:bg-red-950/20"
                                  : "bg-[var(--surface-soft)]"
                            }
                            ${getDifferenceClass(
                              difference,
                            )}
                          `}
                        >
                          <span>
                            {difference > 0
                              ? "+"
                              : ""}
                            {formatNumber(
                              difference,
                            )}
                          </span>
                        </div>
                      </td>

                      {/* ====================================================
                          CATATAN
                      ==================================================== */}

                      <td className="px-4 py-3">
                        {onNoteChange ? (
                          <TextInput
                            value={
                              item.notes ?? ""
                            }
                            placeholder="Tambahkan catatan..."
                            disabled={
                              disabled ||
                              submitting
                            }
                            onChange={(
                              value,
                            ) =>
                              onNoteChange(
                                item.id,
                                value,
                              )
                            }
                          />
                        ) : (
                          <span className="text-sm text-[var(--text-soft)]">
                            {item.notes || "-"}
                          </span>
                        )}
                      </td>

                      {/* ====================================================
                          DELETE
                      ==================================================== */}

                      <td className="px-4 py-4 text-right">
												<IconAction
													variant="delete"
													size="sm"
													onClick={() => onRemove(item.id)}
													disabled={disabled || submitting}
												/>
                      </td>
                    </tr>
                  );
                },
              )}
            </tbody>
          </table>
        </div>
      )}
    </GlassCard>
  );
}