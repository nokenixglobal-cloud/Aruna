//===================================================================
// apps\web\shared\unit-features\inventory\stock-out\components\StockOutTable.tsx
//===================================================================

"use client";

import {
  CalendarDays,
  PackageSearch,
  Warehouse,
  ArrowDownToLine,
} from "lucide-react";

import CartTable from "@/shared/unit-features/penjualan/components/CartTable";
import StatusPill from "@/components/ui/common/StatusPill";

import type {
  StockOutMovement,
  StockOutWarehouse,
} from "../types/stock-out.types";

interface StockOutTableProps {
  data: StockOutMovement[];
  warehouses: StockOutWarehouse[];
  total?: number;
  loading?: boolean;
}

function formatDate(
  value?: string | null
) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString(
    "id-ID",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
}

function formatNumber(
  value?: number | null
) {
  return new Intl.NumberFormat(
    "id-ID"
  ).format(Number(value || 0));
}

function getWarehouseName(
  warehouseId: string,
  warehouses: StockOutWarehouse[]
) {
  return (
    warehouses.find(
      (warehouse) =>
        warehouse.id ===
        warehouseId
    )?.name || warehouseId
  );
}

function getReference(
  notes?: string | null
) {
  if (!notes) {
    return "-";
  }

  const match = notes.match(
    /Reference:\s*([^\n]+)/i
  );

  return match?.[1]?.trim() || "-";
}

function getProductLabel(
  row: StockOutMovement
) {
  if (!row.product_id) {
    return "-";
  }

  return `Product ${row.product_id.slice(
    0,
    8
  )}…`;
}

function getReasonLabel(
  reason?: string | null
) {
  switch (reason) {
    case "sale":
      return "Penjualan";

    case "transfer":
      return "Transfer";

    case "return":
      return "Retur";

    case "adjustment":
      return "Penyesuaian";

    case "damage":
      return "Barang Rusak";

    default:
      return reason || "-";
  }
}

export default function StockOutTable({
  data,
  warehouses,
  loading = false,
}: StockOutTableProps) {
  const columns = [
    {
      key: "movement_date",
      label: "Tanggal",
      className:
        "whitespace-nowrap",
      render: (
        row: StockOutMovement
      ) => (
        <div className="flex items-center gap-2">
          <CalendarDays
            size={15}
            className="text-[var(--text-soft)]"
          />

          <span>
            {formatDate(
              row.movement_date
            )}
          </span>
        </div>
      ),
    },

    {
      key: "reference",
      label: "Referensi",
      className:
        "min-w-[140px]",
      render: (
        row: StockOutMovement
      ) => (
        <span className="font-medium text-[var(--fg)]">
          {getReference(
            row.notes
          )}
        </span>
      ),
    },

    {
      key: "product",
      label: "Produk",
      className:
        "min-w-[180px]",
      render: (
        row: StockOutMovement
      ) => (
        <div className="flex items-center gap-2">
          <PackageSearch
            size={16}
            className="shrink-0 text-[var(--brand-primary)]"
          />

          <div className="min-w-0">
            <p className="truncate font-medium text-[var(--fg)]">
              {getProductLabel(
                row
              )}
            </p>

            {row.variant_id && (
              <p className="text-xs text-[var(--text-soft)]">
                Variant:{" "}
                {row.variant_id.slice(
                  0,
                  8
                )}
                …
              </p>
            )}
          </div>
        </div>
      ),
    },

    {
      key: "warehouse",
      label: "Gudang",
      className:
        "min-w-[150px]",
      render: (
        row: StockOutMovement
      ) => (
        <div className="flex items-center gap-2">
          <Warehouse
            size={15}
            className="text-[var(--text-soft)]"
          />

          <span>
            {getWarehouseName(
              row.warehouse_id,
              warehouses
            )}
          </span>
        </div>
      ),
    },

    {
      key: "quantity",
      label: "Quantity",
      className:
        "text-right whitespace-nowrap",
      headerClassName:
        "text-right",
      render: (
        row: StockOutMovement
      ) => (
        <span className="font-semibold">
          {formatNumber(
            row.quantity
          )}
        </span>
      ),
    },

    {
      key: "reason",
      label: "Sumber",
      className:
        "whitespace-nowrap",
      render: (
        row: StockOutMovement
      ) => (
        <StatusPill
          active
          size="sm"
          label={getReasonLabel(
            row.movement_reason
          )}
        />
      ),
    },

    {
      key: "direction",
      label: "Arah",
      className:
        "whitespace-nowrap",
      render: (
        row: StockOutMovement
      ) => (
        <div className="flex items-center gap-2 text-red-600">
          <ArrowDownToLine
            size={15}
          />

          <span className="text-xs font-medium">
            Stock Out
          </span>
        </div>
      ),
    },
  ];

  return (
    <CartTable
      columns={columns}
      data={data}
      loading={loading}
    />
  );
}