//==================================================================
// apps/web/shared/unit-features/pesanan/Orders/components/OrderList.tsx
//==================================================================

"use client";

import React from "react";

import {
  BadgeCheck,
  Ban,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Clock3,
  CreditCard,
  Eye,
  Pencil,
  Trash2,
  LayoutGrid,
  List,
  Plus,
  Receipt,
  RotateCcw,
  ShoppingCart,
  Sparkles,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import SearchInput from "@/components/ui/forms/SearchInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import ActionBar from "@/components/ui/common/ActionBar";
import EmptyState from "@/components/ui/common/EmptyState";
import StatCard from "@/components/ui/cards/StatCard";
import DatePicker from "@/components/ui/forms/DatePicker";

import type {
  Order,
  OrderMode,
  OrderPeriod,
  OrderSummary,
  OrderViewMode,
} from "../types/Orders.types";

import {
  formatOrderDate,
  formatRupiah,
} from "../utils/orders.utils";

//==================================================================
// PROPS
//==================================================================

type OrderListProps = {
  mode: OrderMode;
  data: Order[];
  summary: OrderSummary;
  loading: boolean;
  viewMode: OrderViewMode;

  search: string;
  status: string;
  paymentStatus: string;
  productionStatus: string;
  period: OrderPeriod;
  dateFrom: string;
  dateTo: string;

  expandedRows: Record<string, boolean>;

  listTitle?: string;
  entityLabel?: string;
  emptyTitle?: string;
  emptyDescription?: string;

  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onPaymentStatusChange: (value: string) => void;
  onProductionStatusChange: (value: string) => void;
  onPeriodChange: (value: OrderPeriod) => void;
  onDateFromChange: (value: string) => void;
  onDateToChange: (value: string) => void;
  onViewModeChange: (value: OrderViewMode) => void;
  onToggleRow: (id: string) => void;
  onAdd: () => void;
  onPreview: (order: Order) => void;
  onEdit: (order: Order) => void;
  onDelete: (id: string) => void;
  onSendToKasir: (id: string) => void;
};

//==================================================================
// COMPONENT
//==================================================================

export default function OrderList({
  mode,
  data,
  summary,
  loading,
  viewMode,
  search,
  status,
  paymentStatus,
  productionStatus,
  period,
  dateFrom,
  dateTo,
  expandedRows,
  listTitle = "Daftar Pesanan",
  entityLabel,
  emptyTitle = "Belum ada pesanan",
  emptyDescription = "Belum ada data pesanan.",
  onSearchChange,
  onStatusChange,
  onPaymentStatusChange,
  onProductionStatusChange,
  onPeriodChange,
  onDateFromChange,
  onDateToChange,
  onViewModeChange,
  onToggleRow,
  onAdd,
  onPreview,
  onEdit,
  onDelete,
  onSendToKasir,
}: OrderListProps) {
  const isTenant = mode === "TENANT";

  const displayEntityLabel =
    entityLabel || (isTenant ? "Tenant" : "Unit Usaha");

  return (
    <div className="space-y-3">
      <section aria-label="Ringkasan pesanan offline" className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--primary)]">Ringkasan Periode</p>
            <h2 className="mt-1 text-lg font-black tracking-tight text-[var(--fg)]">Informasi Pesanan</h2>
          </div>
          {!loading && <span className="text-xs text-[var(--text-soft)]">{summary.total} pesanan</span>}
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
          <StatCard title="Total Pesanan" value={loading ? "—" : summary.total} note="Pada periode terpilih" icon={<ShoppingCart />} variant="neutral" size="md" />
          <StatCard title="Draft" value={loading ? "—" : summary.draft} note="Belum dikirim ke kasir" icon={<Receipt />} variant="info" size="md" />
          <StatCard title="Belum Lunas" value={loading ? "—" : summary.unpaid} note="Belum bayar / sebagian" icon={<CreditCard />} variant="warning" size="md" />
          <StatCard title="Antrian / Proses" value={loading ? "—" : summary.processing} note="Dalam alur produksi" icon={<Clock3 />} variant="neutral" size="md" />
          <StatCard title="Selesai" value={loading ? "—" : summary.completed} note="Pesanan terselesaikan" icon={<BadgeCheck />} variant="success" size="md" />
          <StatCard title="Dibatalkan" value={loading ? "—" : summary.cancelled} note="Pesanan batal" icon={<Ban />} variant="danger" size="md" />
        </div>
      </section>

      {/* ==========================================================
          FILTER BAR
      ========================================================== */}

      <GlassCard className="p-3 sm:p-4">
        <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-bold text-[var(--fg)]">Filter pesanan</h2>
            <p className="mt-0.5 text-xs text-[var(--text-soft)]">Ringkasan dan daftar mengikuti periode yang dipilih.</p>
          </div>
          <button type="button" onClick={() => onPeriodChange("THIS_MONTH")} className="inline-flex w-fit items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-[var(--text-soft)] transition hover:bg-[var(--surface-soft)] hover:text-[var(--primary)]">
            <RotateCcw size={13} /> Periode bulan ini
          </button>
        </div>
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Filter periode pesanan">
          {[
            { value: "TODAY", label: "Hari ini" },
            { value: "LAST_7_DAYS", label: "7 hari" },
            { value: "THIS_MONTH", label: "Bulan ini" },
            { value: "ALL", label: "Semua" },
            { value: "CUSTOM", label: "Rentang tanggal" },
          ].map((option) => {
            const selected = period === option.value;
            return (
              <button key={option.value} type="button" aria-pressed={selected} onClick={() => onPeriodChange(option.value as OrderPeriod)} className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${selected ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm" : "border-[var(--border-soft)] bg-[var(--card)] text-[var(--text-soft)] hover:border-[var(--primary)]/40 hover:text-[var(--primary)]"}`}>
                {option.label}
              </button>
            );
          })}
        </div>
        {period === "CUSTOM" && (
          <div className="mb-3 grid gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/60 p-3 sm:grid-cols-2">
            <DatePicker label="Dari tanggal" value={dateFrom} maxDate={dateTo ? new Date(`${dateTo}T23:59:59`) : undefined} onChange={(value) => onDateFromChange(value ?? "")} placeholder="Pilih tanggal awal" icon={<CalendarDays size={16} />} />
            <DatePicker label="Sampai tanggal" value={dateTo} minDate={dateFrom ? new Date(`${dateFrom}T00:00:00`) : undefined} onChange={(value) => onDateToChange(value ?? "")} placeholder="Pilih tanggal akhir" icon={<CalendarDays size={16} />} />
            <p className="text-[11px] text-[var(--text-soft)] sm:col-span-2">
              {dateFrom && dateTo ? `${formatOrderDate(dateFrom)} — ${formatOrderDate(dateTo)}` : dateFrom ? `Mulai ${formatOrderDate(dateFrom)}` : dateTo ? `Sampai ${formatOrderDate(dateTo)}` : "Pilih tanggal awal dan akhir untuk menampilkan pesanan."}
            </p>
          </div>
        )}
        <ActionBar
          layout="custom"
          compact
          noDivider
        >
          <FilterBar
            search={search}
            status={status}
            paymentStatus={paymentStatus}
            productionStatus={productionStatus}
            viewMode={viewMode}
            onSearchChange={onSearchChange}
            onStatusChange={onStatusChange}
            onPaymentStatusChange={onPaymentStatusChange}
            onProductionStatusChange={onProductionStatusChange}
            onViewModeChange={onViewModeChange}
          />
        </ActionBar>
      </GlassCard>

      {/* ==========================================================
          LIST CARD
      ========================================================== */}

      <GlassCard
        className="
          overflow-hidden
          border-[var(--border-soft)]
          bg-[var(--card)]
          shadow-[0_10px_35px_rgba(0,0,0,0.04)]
        "
      >
        {/* LIST HEADER */}

        <div
          className="
            flex
            flex-wrap
            items-center
            gap-3
            border-b
            border-[var(--border-soft)]
            px-4
            py-4
            sm:px-5
          "
        >
          <span
            className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--primary)]
            "
          >
            <Receipt size={18} strokeWidth={1.8} />
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                className="
                  whitespace-nowrap
                  text-base
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {listTitle}
              </h2>

              <span className="text-[var(--text-soft)]">|</span>

              <span className="truncate text-sm text-[var(--text-soft)]">
                {displayEntityLabel}
              </span>
            </div>
          </div>

          <div className="shrink-0 text-right text-xs text-[var(--text-soft)]">
            <span className="font-bold text-[var(--fg)]">{data.length}</span> ditampilkan
          </div>
        </div>

        {/* LIST CONTENT */}

        <div className="px-4 py-4 sm:px-5">
          {data.length === 0 ? (
            <EmptyState
              variant="compact"
              className="py-8"
              icon={
                <div
                  className="
                    relative
                    flex
                    h-12
                    w-12
                    items-center
                    justify-center
                    rounded-2xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface-soft)]
                    shadow-sm
                  "
                >
                  <span
                    className="
                      pointer-events-none
                      absolute
                      inset-0
                      rounded-2xl
                      bg-[var(--brand-primary-soft)]
                      opacity-30
                      blur-xl
                    "
                  />
                  <Receipt
                    size={23}
                    strokeWidth={1.5}
                    className="relative z-10 text-[var(--primary)]"
                  />
                </div>
              }
              title={emptyTitle}
              description={
                entityLabel
                  ? `${emptyDescription} (${entityLabel})`
                  : emptyDescription
              }
            />
          ) : (
            <>
              {viewMode === "grid" && (
                <div
                  className="
                    grid
                    grid-cols-[repeat(auto-fill,minmax(260px,1fr))]
                    gap-4
                  "
                >
                  {data.map((order) => (
                    <OrderGridCard
                      key={order.id}
                      order={order}
                      onPreview={onPreview}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onSendToKasir={onSendToKasir}
                    />
                  ))}
                </div>
              )}

              {viewMode === "list" && (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1100px] text-sm">
                    <thead className="border-b border-[var(--border-soft)] text-left">
                      <tr>
                        <th className="px-3 py-3">Aksi</th>
                        <th className="px-3 py-3">Order</th>
                        <th className="px-3 py-3">Customer</th>
                        <th className="px-3 py-3">PIC</th>
                        <th className="px-3 py-3">Deadline</th>
                        <th className="px-3 py-3">Total</th>
                        <th className="px-3 py-3">Pembayaran</th>
                        <th className="px-3 py-3">Produksi</th>
                        <th className="px-3 py-3">Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {data.map((order) => {
                        const isExpanded = Boolean(
                          expandedRows[order.id],
                        );

                        return (
                          <React.Fragment key={order.id}>
                            <OrderRow
                              order={order}
                              isExpanded={isExpanded}
                              onToggle={() => onToggleRow(order.id)}
                              onPreview={() => onPreview(order)}
                              onEdit={() => onEdit(order)}
                              onDelete={() => onDelete(order.id)}
                              onSendToKasir={() =>
                                onSendToKasir(order.id)
                              }
                            />

                            {isExpanded && (
                              <OrderItemsRows order={order} />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </GlassCard>

      {/* STICKY ACTION CARD */}

      <StickyActionCard
        icon={<Sparkles size={16} strokeWidth={1.8} />}
        title={
          mode === "TENANT"
            ? "Kelola pesanan tenant"
            : "Kelola pesanan unit"
        }
        description={
          mode === "TENANT"
            ? "Buat dan kelola pesanan pada konteks tenant."
            : "Buat dan kelola pesanan pada konteks unit usaha."
        }
        action={
          <ActionButton
            icon={Plus}
            onClick={onAdd}
            size="sm"
          >
            Buat Pesanan
          </ActionButton>
        }
      />
    </div>
  );
}

//==================================================================
// FILTER BAR
//==================================================================

function FilterBar({
  search,
  status,
  paymentStatus,
  productionStatus,
  viewMode,
  onSearchChange,
  onStatusChange,
  onPaymentStatusChange,
  onProductionStatusChange,
  onViewModeChange,
}: {
  search: string;
  status: string;
  paymentStatus: string;
  productionStatus: string;
  viewMode: OrderViewMode;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onPaymentStatusChange: (value: string) => void;
  onProductionStatusChange: (value: string) => void;
  onViewModeChange: (value: OrderViewMode) => void;
}) {
  return (
    <div className="flex w-full flex-wrap items-center gap-2">
      <div className="min-w-[220px] flex-[2]">
        <SearchInput
          placeholder="Cari kode order, customer, PIC..."
          value={search}
          onChange={onSearchChange}
        />
      </div>

      <div className="min-w-[150px] flex-1">
        <SearchableSelect
          placeholder="Status..."
          value={status}
          onChange={(value) => onStatusChange(String(value))}
          options={[
            { label: "Semua", value: "" },
            { label: "Draft", value: "draft" },
            {
              label: "Menunggu Pembayaran",
              value: "waiting_payment",
            },
            { label: "Diproses", value: "process" },
            { label: "Selesai", value: "done" },
            { label: "Batal", value: "cancel" },
          ]}
        />
      </div>

      <div className="min-w-[150px] flex-1">
        <SearchableSelect
          placeholder="Pembayaran..."
          value={paymentStatus}
          onChange={(value) =>
            onPaymentStatusChange(String(value))
          }
          options={[
            { label: "Semua", value: "" },
            { label: "Belum Bayar", value: "unpaid" },
            { label: "Sebagian", value: "partial" },
            { label: "Lunas", value: "paid" },
          ]}
        />
      </div>

      <div className="min-w-[150px] flex-1">
        <SearchableSelect
          placeholder="Produksi..."
          value={productionStatus}
          onChange={(value) =>
            onProductionStatusChange(String(value))
          }
          options={[
            { label: "Semua", value: "" },
            { label: "Antrian", value: "queue" },
            { label: "Pending", value: "pending" },
            { label: "Diproses", value: "process" },
            { label: "Selesai", value: "done" },
          ]}
        />
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-1">
        <button
          type="button"
          aria-label="Tampilan grid"
          title="Tampilan grid"
          onClick={() => onViewModeChange("grid")}
          className={`
            flex h-9 w-9 items-center justify-center rounded-lg transition
            ${
              viewMode === "grid"
                ? "bg-teal-500 text-white"
                : "bg-muted text-[var(--text-soft)] hover:bg-[var(--surface-soft)]"
            }
          `}
        >
          <LayoutGrid size={16} />
        </button>

        <button
          type="button"
          aria-label="Tampilan list"
          title="Tampilan list"
          onClick={() => onViewModeChange("list")}
          className={`
            flex h-9 w-9 items-center justify-center rounded-lg transition
            ${
              viewMode === "list"
                ? "bg-teal-500 text-white"
                : "bg-muted text-[var(--text-soft)] hover:bg-[var(--surface-soft)]"
            }
          `}
        >
          <List size={16} />
        </button>
      </div>
    </div>
  );
}

//==================================================================
// GRID CARD
//==================================================================

function OrderGridCard({
  order,
  onPreview,
  onEdit,
  onDelete,
  onSendToKasir,
}: {
  order: Order;
  onPreview: (order: Order) => void;
  onEdit: (order: Order) => void;
  onDelete: (id: string) => void;
  onSendToKasir: (id: string) => void;
}) {
  return (
    <GlassCard className="space-y-3 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2 font-semibold">
          <Receipt
            size={16}
            className="shrink-0 text-[var(--brand-primary)]"
          />
          <span className="truncate">{order.order_number}</span>
        </div>

        {order.status === "draft" ? (
          <button
            type="button"
            onClick={() => onSendToKasir(order.id)}
          >
            <StatusPill status={order.status} />
          </button>
        ) : (
          <StatusPill status={order.status} />
        )}
      </div>

      <div className="flex items-center gap-2 text-sm opacity-70">
        <ShoppingCart size={15} />
        <span className="truncate">
          {order.customer_name || "Umum"}
        </span>
      </div>

      <div className="text-lg font-bold text-emerald-400">
        {formatRupiah(order.total_amount)}
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="text-xs opacity-60">
          {order.items.length} item
        </div>

        <RowActionMenu
          actions={[
            { label: "Lihat pesanan", icon: <Eye size={16} />, onClick: () => onPreview(order) },
            { label: "Edit pesanan", icon: <Pencil size={16} />, onClick: () => onEdit(order) },
            { label: "Hapus pesanan", icon: <Trash2 size={16} />, onClick: () => onDelete(order.id), danger: true },
          ]}
        />
      </div>
    </GlassCard>
  );
}

//==================================================================
// TABLE ROW
//==================================================================

function OrderRow({
  order,
  isExpanded,
  onToggle,
  onPreview,
  onEdit,
  onDelete,
  onSendToKasir,
}: {
  order: Order;
  isExpanded: boolean;
  onToggle: () => void;
  onPreview: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onSendToKasir: () => void;
}) {
  return (
    <tr className="border-b border-[var(--border-soft)] transition-colors hover:bg-[var(--surface-soft)]">
      <td className="px-3 py-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={
              isExpanded
                ? "Tutup detail order"
                : "Lihat detail order"
            }
            title={isExpanded ? "Tutup detail" : "Lihat detail"}
            onClick={onToggle}
            className="flex h-8 w-8 items-center justify-center rounded-lg transition hover:bg-[var(--surface-soft)]"
          >
            {isExpanded ? (
              <ChevronDown size={16} />
            ) : (
              <ChevronRight size={16} />
            )}
          </button>

          <RowActionMenu
            actions={[
              { label: "Lihat pesanan", icon: <Eye size={16} />, onClick: onPreview },
              { label: "Edit pesanan", icon: <Pencil size={16} />, onClick: onEdit },
              { label: "Hapus pesanan", icon: <Trash2 size={16} />, onClick: onDelete, danger: true },
            ]}
          />
        </div>
      </td>

      <td className="px-3 py-3 font-semibold">
        <div className="flex items-center gap-2">
          <Receipt
            size={15}
            className="text-[var(--brand-primary)]"
          />
          {order.order_number}
        </div>
      </td>

      <td className="px-3 py-3">
        {order.customer_name || "-"}
      </td>

      <td className="px-3 py-3">
        {order.pic_name || "-"}
      </td>

      <td className="whitespace-nowrap px-3 py-3 text-xs">
        {formatOrderDate(order.pickup_date)}
        {" · "}
        {order.pickup_time || "-"}
      </td>

      <td className="px-3 py-3 font-semibold text-emerald-400">
        {formatRupiah(order.total_amount)}
      </td>

      <td className="px-3 py-3">
        <StatusPill status={order.payment_status} />
      </td>

      <td className="px-3 py-3">
        <StatusPill status={order.production_status} />
      </td>

      <td className="px-3 py-3">
        {order.status === "draft" ? (
          <button type="button" onClick={onSendToKasir}>
            <StatusPill status={order.status} />
          </button>
        ) : (
          <StatusPill status={order.status} />
        )}
      </td>
    </tr>
  );
}

//==================================================================
// EXPANDED ITEMS
//==================================================================

function OrderItemsRows({
  order,
}: {
  order: Order;
}) {
  if (!order.items || order.items.length === 0) {
    return (
      <tr className="bg-[var(--surface-soft)] text-xs">
        <td
          className="py-3 pl-14 text-[var(--text-soft)]"
          colSpan={9}
        >
          Tidak ada item
        </td>
      </tr>
    );
  }

  return (
    <>
      {order.items.map((item) => (
        <tr
          key={item.id}
          className="bg-[var(--surface-soft)] text-xs"
        >
          <td className="py-2 pl-14 font-medium">
            {item.name}
          </td>

          <td className="py-2">
            x{item.quantity}
          </td>

          <td className="py-2">
            {formatRupiah(item.base_price)}
          </td>

          <td className="py-2">
            {formatRupiah(item.total_price)}
          </td>

          <td className="py-2">
            {item.product_type}
          </td>

          <td className="py-2">
            {item.assembled_spec ? "Assembled" : ""}
          </td>

          <td colSpan={3} />
        </tr>
      ))}
    </>
  );
}
