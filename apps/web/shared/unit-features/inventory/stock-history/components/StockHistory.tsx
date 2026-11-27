//================================================================================
// apps/web/shared/unit-features/inventory/stock-history/components/StockHistory.tsx
//================================================================================

"use client";

import type { ReactNode } from "react";

import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowUpFromLine,
  ClipboardCheck,
  History,
  PackageSearch,
  RefreshCcw,
  RotateCcw,
  Search,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import PageHeader from "@/components/ui/common/PageHeader";
import StatusPill from "@/components/ui/common/StatusPill";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import CartTable, {
  type TableColumn,
} from "@/shared/unit-features/penjualan/components/CartTable";

import { useStockHistory } from "../hooks/useStockHistory";

import type {
  StockHistoryItem,
  StockHistoryProps,
  StockHistoryRange,
  StockHistorySource,
} from "../types/stock-history.types";

const formatNumber = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 3,
  }).format(Number(value ?? 0));

const formatDateTime = (value?: string) => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getSourceLabel = (
  item: StockHistoryItem,
) => {
  switch (item.source) {
    case "STOCK_IN":
      return "Stock In";
    case "STOCK_OUT":
      return "Stock Out";
    case "STOCK_OPNAME":
      return "Stock Opname";
    default:
      return item.movement_type || "-";
  }
};

const SummaryItem = ({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: number;
  icon: ReactNode;
  tone: string;
}) => (
  <GlassCard className="rounded-2xl p-5">
    <div className="flex items-center gap-3">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${tone}`}
      >
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-soft)]">
          {label}
        </p>

        <p className="mt-1 text-xl font-semibold text-[var(--fg)]">
          {formatNumber(value)}
        </p>
      </div>
    </div>
  </GlassCard>
);

export default function StockHistory({
  mode,
  tenantId,
  unitUuid,
  apiEndpoint,
}: StockHistoryProps) {
  const {
    data,
    summary,
    meta,
    warehouses,

    range,
    setRange,
    warehouseId,
    setWarehouseId,
    source,
    setSource,
    search,
    setSearch,
    page,
    setPage,

    loading,
    refreshing,
    loadingWarehouses,
    error,

    refresh,
    resetFilters,
  } = useStockHistory({
    mode,
    tenantId,
    unitUuid,
    apiEndpoint,
  });

  const columns: TableColumn<StockHistoryItem>[] = [
    {
      key: "movement_date",
      label: "Tanggal",
      width: "16%",
      render: (item) => (
        <div>
          <p className="text-sm font-medium text-[var(--fg)]">
            {formatDateTime(item.movement_date)}
          </p>

          <p className="mt-1 text-xs text-[var(--text-soft)]">
            {item.id.slice(0, 8)}...
          </p>
        </div>
      ),
    },
    {
      key: "source",
      label: "Tipe",
      width: "13%",
      render: (item) => (
        <StatusPill
          status={
            item.source === "STOCK_IN"
              ? "success"
              : "warning"
          }
        >
          {getSourceLabel(item)}
        </StatusPill>
      ),
    },
    {
      key: "product_name",
      label: "Produk",
      width: "20%",
      render: (item) => (
        <div>
          <p className="text-sm font-medium text-[var(--fg)]">
            {item.product_name || item.product_id}
          </p>

          {item.variant_name && (
            <p className="mt-1 text-xs text-[var(--text-soft)]">
              {item.variant_name}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "warehouse_name",
      label: "Gudang",
      width: "15%",
      render: (item) => (
        <span className="text-sm text-[var(--text-muted)]">
          {item.warehouse_name || item.warehouse_id || "-"}
        </span>
      ),
    },
    {
      key: "quantity",
      label: "Perubahan",
      align: "right",
      width: "12%",
      render: (item) => {
        const isIn =
          String(
            item.movement_direction,
          ).toUpperCase() === "IN";

        return (
          <span
            className={
              isIn
                ? "font-semibold text-emerald-600 dark:text-emerald-400"
                : "font-semibold text-red-600 dark:text-red-400"
            }
          >
            {isIn ? "+" : "-"}
            {formatNumber(item.quantity)}
          </span>
        );
      },
    },
    {
      key: "balance",
      label: "Saldo",
      align: "right",
      width: "14%",
      render: (item) => (
        <div className="text-right">
          <p className="text-sm font-medium text-[var(--fg)]">
            {formatNumber(item.qty_after)}
          </p>

          <p className="mt-1 text-xs text-[var(--text-soft)]">
            dari {formatNumber(item.qty_before)}
          </p>
        </div>
      ),
    },
    {
      key: "movement_reason",
      label: "Alasan",
      width: "16%",
      render: (item) => (
        <div>
          <p className="text-sm text-[var(--fg)]">
            {item.movement_reason || "-"}
          </p>

          {item.notes && (
            <p className="mt-1 max-w-[240px] truncate text-xs text-[var(--text-soft)]">
              {item.notes}
            </p>
          )}
        </div>
      ),
    },
  ];

  const hasFilters =
    range !== "30d" ||
    !!warehouseId ||
    !!source ||
    !!search;

  const totalPages =
    Number(meta.total_pages ?? 0);

  const visibleData =
    data.length > meta.limit
      ? data.slice(
          (page - 1) * meta.limit,
          page * meta.limit,
        )
      : data;

  const startItem =
    meta.total === 0
      ? 0
      : (page - 1) * meta.limit + 1;

  const endItem = Math.min(
    page * meta.limit,
    meta.total,
  );

  return (
    <div className="space-y-6 pb-24">
      <PageHeader
        title="Stock History"
        subtitle="Pantau seluruh riwayat pergerakan stok pada unit usaha."
        icon={<History size={24} />}
        gradient
        className="mt-3"
        actions={
          <ActionButton
            variant="outline"
            icon={
              <RefreshCcw
                size={17}
                className={
                  refreshing
                    ? "animate-spin"
                    : undefined
                }
              />
            }
            onClick={refresh}
            disabled={loading || refreshing}
          >
            Refresh
          </ActionButton>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryItem
          label="Total Pergerakan"
          value={summary.total_movements}
          icon={<History size={18} />}
          tone="border-[var(--brand-primary-soft)] bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"
        />

        <SummaryItem
          label="Qty Masuk"
          value={summary.stock_in_qty}
          icon={<ArrowDownToLine size={18} />}
          tone="border-emerald-200/60 bg-emerald-50 text-emerald-600 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-400"
        />

        <SummaryItem
          label="Qty Keluar"
          value={summary.stock_out_qty}
          icon={<ArrowUpFromLine size={18} />}
          tone="border-red-200/60 bg-red-50 text-red-600 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-400"
        />

        <SummaryItem
          label="Koreksi Opname"
          value={summary.stock_opname_qty}
          icon={<ClipboardCheck size={18} />}
          tone="border-violet-200/60 bg-violet-50 text-violet-600 dark:border-violet-900/50 dark:bg-violet-950/20 dark:text-violet-400"
        />
      </div>

      <GlassCard className="rounded-3xl p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <SearchableSelect
            label="Periode"
            value={range}
            options={[
              { label: "7 Hari", value: "7d" },
              { label: "30 Hari", value: "30d" },
              { label: "90 Hari", value: "90d" },
            ]}
            onChange={(value) =>
              setRange(
                String(value) as StockHistoryRange,
              )
            }
          />

          <SearchableSelect
            label="Gudang"
            value={warehouseId}
            options={[
              {
                label: loadingWarehouses
                  ? "Memuat gudang..."
                  : "Semua Gudang",
                value: "",
              },
              ...warehouses.map((warehouse) => ({
                label: warehouse.name,
                value: warehouse.id,
              })),
            ]}
            onChange={(value) =>
              setWarehouseId(String(value))
            }
            disabled={loadingWarehouses}
          />

          <SearchableSelect
            label="Tipe Pergerakan"
            value={source}
            options={[
              {
                label: "Semua Pergerakan",
                value: "",
              },
              {
                label: "Stock In",
                value: "STOCK_IN",
              },
              {
                label: "Stock Out",
                value: "STOCK_OUT",
              },
              {
                label: "Stock Opname",
                value: "STOCK_OPNAME",
              },
            ]}
            onChange={(value) =>
              setSource(
                String(value) as StockHistorySource,
              )
            }
          />

          <TextInput
            label="Cari"
            value={search}
            placeholder="Produk, alasan, atau catatan..."
            icon={<Search size={16} />}
            onChange={setSearch}
          />
        </div>

        {hasFilters && (
          <div className="mt-4 flex justify-end">
            <ActionButton
              variant="outline"
              icon={<RotateCcw size={15} />}
              onClick={resetFilters}
            >
              Reset Filter
            </ActionButton>
          </div>
        )}
      </GlassCard>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-300">
          {error}
        </div>
      )}

      <GlassCard className="overflow-hidden rounded-3xl p-0">
        <div className="flex flex-col gap-3 border-b border-[var(--border-soft)] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[var(--fg)]">
              Riwayat Pergerakan
            </h2>

            <p className="mt-1 text-xs text-[var(--text-soft)]">
              Catatan stok masuk, stok keluar, dan koreksi hasil stock opname.
            </p>
          </div>

          <StatusPill status="success">
            {meta.total.toLocaleString("id-ID")} transaksi
          </StatusPill>
        </div>

        {loading && data.length === 0 ? (
          <div className="flex items-center justify-center gap-2 px-6 py-16 text-sm text-[var(--text-soft)]">
            <RefreshCcw
              size={18}
              className="animate-spin"
            />
            Memuat stock history...
          </div>
        ) : data.length === 0 ? (
          <div className="px-6 py-12">
            <EmptyState
              variant="compact"
              icon={
                <PackageSearch
                  size={42}
                  strokeWidth={1.5}
                />
              }
              title={
                hasFilters
                  ? "Riwayat tidak ditemukan"
                  : "Belum ada riwayat stok"
              }
              description={
                hasFilters
                  ? "Tidak ada pergerakan stok yang sesuai dengan filter."
                  : "Pergerakan Stock In, Stock Out, dan hasil finalisasi Stock Opname akan tampil di sini."
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <CartTable<StockHistoryItem>
              columns={columns}
              data={visibleData}
              showIndex
              indexOffset={(page - 1) * meta.limit}  
              hoverable
              stickyHeader
              emptyText="Belum ada riwayat stok."
            />
          </div>
        )}

        {data.length > 0 && totalPages > 1 && (
          <div className="flex flex-col gap-4 border-t border-[var(--border-soft)] bg-[var(--surface-soft)] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-[var(--text-soft)]">
              Menampilkan {startItem}–{endItem} dari{" "}
              {meta.total.toLocaleString("id-ID")} transaksi
            </p>

            <div className="flex items-center gap-2">
              <ActionButton
                variant="outline"
                icon={<ArrowLeft size={15} />}
                onClick={() => setPage(page - 1)}
                disabled={page <= 1 || loading}
              >
                Sebelumnya
              </ActionButton>

              <span className="rounded-lg border border-[var(--border-soft)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-[var(--fg)]">
                {page} / {totalPages}
              </span>

              <ActionButton
                variant="outline"
                onClick={() => setPage(page + 1)}
                disabled={
                  page >= totalPages || loading
                }
              >
                Berikutnya
              </ActionButton>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
