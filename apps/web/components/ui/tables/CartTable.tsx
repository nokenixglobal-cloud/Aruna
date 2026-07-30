//============================================
// apps\web\components\ui\tables\CartTable.tsx
//============================================

"use client";

import { ReactNode, useMemo, useState } from "react";
import clsx from "clsx";
import SelectPremium from "@/components/ui/forms/SelectPremium";
import BaseModal from "@/components/modals/BaseModal";

/* =====================================================
 * TYPES
 * ===================================================== */

export type TableColumn<T = any> = {
  key: string;
  label: string;
  align?: "left" | "center" | "right";
  width?: string;
  sortable?: boolean;
  render?: (row: T, index: number) => ReactNode;
  className?: string;
};

export type CartTableItem = {
  [key: string]: any;
};

type SortState = {
  key: string;
  direction: "asc" | "desc";
} | null;

type CartTableProps<T = CartTableItem> = {
  columns?: TableColumn<T>[];
  data?: T[];
  renderCell?: Record<string, (value: any) => React.ReactNode>;

  /** POS MODE */
  items?: {
    name: string | ReactNode;
    qty: number;
    unit?: string;
    price: number | string;

    units?: {
      name: string;
      price: number;
      unit_id?: string;
    }[];

    onQtyChange?: (val: number) => void;
    onUnitChange?: (unit: string) => void;
    onRemove?: () => void;
  }[];

  showIndex?: boolean;
  emptyText?: string;
  loading?: boolean;
  striped?: boolean;
  dense?: boolean;
  hoverable?: boolean;
  stickyHeader?: boolean;
  footer?: ReactNode;
  onRowClick?: (row: T, index: number) => void;
};

/* =====================================================
 * COMPONENT
 * ===================================================== */

export default function CartTable<T = CartTableItem>({
  columns,
  data = [],
  items,
  showIndex = false,
  emptyText = "Belum ada data",
  loading = false,
  striped = false,
  dense = false,
  hoverable = true,
  stickyHeader = false,
  footer,
  onRowClick,
}: CartTableProps<T>) {
  const [sort, setSort] = useState<SortState>(null);
  const safeData = Array.isArray(data) ? data : [];
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  
  const sortedData = useMemo(() => {
    if (!columns || !sort) return safeData;

    return [...safeData].sort((a: any, b: any) => {
      const av = a?.[sort.key];
      const bv = b?.[sort.key];

      if (av === bv) return 0;

      return sort.direction === "asc"
        ? av > bv
          ? 1
          : -1
        : av < bv
        ? 1
        : -1;
    });
  }, [safeData, sort, columns]);

  /* ========================= LOADING ========================= */

  if (loading) {
    return (
      <div className="py-10 text-center text-sm text-slate-500">
        Memuat data...
      </div>
    );
  }

  /* =====================================================
   * MODE TABLE (columns)
   * ===================================================== */

  if (columns) {
    if (sortedData.length === 0) {
      return (
        <div className="py-8 text-center text-sm text-slate-500">
          {emptyText}
        </div>
      );
    }

    return (
      <div className="overflow-auto rounded-xl border">
        <table className="w-full text-sm table-fixed">
          <thead
            className={clsx(
              "bg-slate-100",
              stickyHeader && "sticky top-0 z-10"
            )}
          >
            <tr>
              {showIndex && (
                <th className="p-3 text-center w-12">No</th>
              )}

              {columns.map((col) => (
                <th
                  key={col.key}
                  className={clsx(
                    "p-3",
                    col.align === "center" && "text-center",
                    col.align === "right" && "text-right",
                    col.className
                  )}
                  style={{ width: col.width }}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {sortedData.map((row, i) => (
              <tr
                key={i}
                onClick={() => onRowClick?.(row, i)}
                className={clsx(
                  hoverable && "hover:bg-slate-50 cursor-pointer",
                  striped && i % 2 === 1 && "bg-slate-50/40",
                  dense ? "text-xs" : "text-sm"
                )}
              >
                {showIndex && (
                  <td className="p-3 text-center">{i + 1}</td>
                )}

                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={clsx(
                      "p-3",
                      col.align === "center" && "text-center",
                      col.align === "right" && "text-right"
                    )}
                  >
                    {col.render
                      ? col.render(row, i)
                      : (row as any)?.[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        {footer && <div className="border-t p-3">{footer}</div>}
      </div>
    );
  }

  /* =====================================================
   * MODE POS
   * ===================================================== */

  const isEmpty = !items || items.length === 0;

  return (
    <div className="overflow-auto rounded-xl border shadow-sm">
      <table className="w-full text-sm table-fixed">
        <thead className="bg-teal-50 font-semibold text-teal-700 sticky top-0 z-10">
          <tr>
            <th className="py-3 px-2 text-center" style={{ width: "5.5%" }}>No</th>
            <th className="py-3 px-2 text-left" style={{ width: "39%" }}>Item</th>
            <th className="py-3 px-2 text-center" style={{ width: "11%" }}>Qty</th>
            <th className="py-3 px-2 text-center" style={{ width: "11%" }}>Satuan</th>
            <th className="py-3 px-2 text-right" style={{ width: "16.5%" }}>Harga</th>
            <th className="py-3 px-2 text-right" style={{ width: "16.5%" }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {isEmpty ? (
            <tr>
              <td colSpan={6} className="p-6 text-center text-slate-500">
                {emptyText}
              </td>
            </tr>
          ) : (
            items.map((item, i) => {
              const price = Number(item.price ?? 0);
              const qty = Number(item.qty ?? 0);
              const total = price * qty;
              const units = Array.isArray(item.units) ? item.units : [];

              return (
                <tr
                  key={i}
                  onDoubleClick={() => {
                    setSelectedItem(item);
                    setShowConfirm(true);
                  }}
                  className={clsx(
                    hoverable && "hover:bg-red-50 cursor-pointer",
                    striped && i % 2 === 1 && "bg-slate-50/40"
                  )}
                >
                  <td className="py-1.5 px-2 text-center">{i + 1}</td>

                    <td className="py-1.5 px-2">
                      <div className="min-w-0">
                        <span className="block truncate">{item.name}</span>
                      </div>
                    </td>
                  <td className="py-1.5 px-2 text-center">
                    <input
                      type="number"
                      min={0}
                      value={qty}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (!isNaN(val) && val >= 0) {
                          item.onQtyChange?.(val);
                        }
                      }}
                      className="w-14 px-1 py-0.5 border rounded text-center text-sm"
                    />
                  </td>

                  <td className="py-1.5 px-2 text-center">
                    <SelectPremium
                      value={item.unit ?? ""}
                      onChange={(val: string) => item.onUnitChange?.(val)}
                      options={units.map((u, idx) => ({
                        value: String(u.unit_id || idx),
                        label: u.name,
                      }))}
                    />
                  </td>

                  <td className="p-3 text-right">
                    {price.toLocaleString("id-ID")}
                  </td>

                  <td className="p-3 text-right font-semibold">
                    {total.toLocaleString("id-ID")}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
      <BaseModal
        open={showConfirm}
        onClose={() => setShowConfirm(false)}
        title="Hapus Item"
      >
        <div className="space-y-4">
          <div className="text-sm text-slate-600">
            Yakin ingin menghapus item ini?
          </div>

          <div className="flex justify-end gap-2">
            <button
              onClick={() => setShowConfirm(false)}
              className="px-3 py-1 rounded border"
            >
              Batal
            </button>

            <button
              onClick={() => {
                selectedItem?.onRemove?.();
                setShowConfirm(false);
              }}
              className="px-3 py-1 rounded bg-red-500 text-white"
            >
              Hapus
            </button>
          </div>
        </div>
      </BaseModal>
    </div>
  );
}