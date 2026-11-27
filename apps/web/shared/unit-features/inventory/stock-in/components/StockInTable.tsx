//===================================================================
// apps\web\shared\unit-features\inventory\stock-in\components\StockInTable.tsx
//===================================================================

"use client";

import {
  ArrowDownToLine,
  CalendarDays,
  Hash,
  Package,
  Warehouse,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import StatusPill from "@/components/ui/common/StatusPill";
import CartTable from "@/shared/unit-features/penjualan/components/CartTable";

import type {
  StockInMovement,
  StockInWarehouse,
} from "../types/stock-in.types";

interface StockInTableProps {
  data: StockInMovement[];
  warehouses: StockInWarehouse[];
  total: number;
  loading?: boolean;
}

function formatDate(value?: string) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat(
    "id-ID",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  ).format(date);
}

function formatNumber(value: number) {
  return new Intl.NumberFormat(
    "id-ID"
  ).format(Number(value || 0));
}

function getWarehouseName(
  id: string,
  warehouses: StockInWarehouse[]
) {
  return (
    warehouses.find(
      (warehouse) =>
        warehouse.id === id
    )?.name || id
  );
}

function getReference(notes?: string | null) {
  if (!notes) return "-";

  const match = notes.match(
    /Reference:\s*([^|]+)/i
  );

  return match?.[1]?.trim() || "-";
}

function getProductLabel(
  row: StockInMovement
) {
  return `Product ${row.product_id.slice(
    0,
    8
  )}…`;
}

function getReasonLabel(reason?: string) {
  switch (
    String(reason || "").toUpperCase()
  ) {
    case "PURCHASE":
      return "Pembelian";

    case "RETURN":
      return "Retur";

    case "ADJUSTMENT":
      return "Penyesuaian";

    default:
      return reason || "Stock In";
  }
}

export default function StockInTable({
  data,
  warehouses,
  total,
  loading = false,
}: StockInTableProps) {
  const rows = data.map((row) => ({
    date: (
      <div className="flex items-center gap-2">
        <CalendarDays
          size={14}
          className="text-[var(--text-soft)]"
        />

        <span>
          {formatDate(row.movement_date)}
        </span>
      </div>
    ),

    reference: (
      <div className="flex items-center gap-2">
        <Hash
          size={14}
          className="text-[var(--brand-primary)]"
        />

        <span className="font-medium">
          {getReference(row.notes)}
        </span>
      </div>
    ),

    product: (
      <div className="flex min-w-[180px] items-center gap-2">
        <div
          className="
            flex
            h-8
            w-8
            shrink-0
            items-center
            justify-center
            rounded-lg
            bg-[var(--surface-soft)]
            text-[var(--text-soft)]
          "
        >
          <Package size={14} />
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-[var(--fg)]">
            {getProductLabel(row)}
          </p>

          <p className="text-[11px] text-[var(--text-soft)]">
            {row.product_id}
          </p>
        </div>
      </div>
    ),

    warehouse: (
      <div className="flex items-center gap-2 whitespace-nowrap">
        <Warehouse
          size={14}
          className="text-[var(--text-soft)]"
        />

        {getWarehouseName(
          row.warehouse_id,
          warehouses
        )}
      </div>
    ),

    quantity: (
      <span className="font-semibold text-[var(--fg)]">
        +{formatNumber(row.quantity)}
      </span>
    ),

    reason: (
      <StatusPill
        label={getReasonLabel(
          row.movement_reason
        )}
        status="success"
        size="xs"
        variant="soft"
        icon={<ArrowDownToLine size={11} />}
      />
    ),
  }));

  return (
    <GlassCard
      className="
        overflow-hidden
        rounded-3xl
        p-0
      "
    >
      <div
        className="
          flex
          flex-col
          gap-3
          border-b
          border-[var(--border-soft)]
          px-6
          py-5
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >
        <div className="flex items-start gap-3">
          <div
            className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              text-[var(--brand-primary)]
            "
          >
            <ArrowDownToLine size={17} />
          </div>

          <SectionTitle
            title="Riwayat Stock In"
            subtitle="Daftar penerimaan barang yang tercatat di inventory."
          />
        </div>

        <StatusPill
          label={`${total} transaksi`}
          status="info"
          size="xs"
          variant="soft"
        />
      </div>

      <div className="overflow-x-auto">
        {loading ? (
          <div className="flex min-h-[260px] items-center justify-center">
            <div className="text-xs text-[var(--text-soft)]">
              Memuat transaksi Stock In...
            </div>
          </div>
        ) : (
          <CartTable
            columns={[
              {
                key: "date",
                label: "Tanggal",
              },
              {
                key: "reference",
                label: "Referensi",
              },
              {
                key: "product",
                label: "Produk",
              },
              {
                key: "warehouse",
                label: "Gudang",
              },
              {
                key: "quantity",
                label: "Qty",
              },
              {
                key: "reason",
                label: "Sumber",
              },
            ]}
            data={rows}
          />
        )}
      </div>
    </GlassCard>
  );
}