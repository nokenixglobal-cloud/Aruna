"use client";

import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Ban,
  CalendarDays,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Package,
  RotateCcw,
  ShoppingBag,
  Truck,
} from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import IconWrapper from "@/components/ui/common/IconWrapper";
import StatusPill from "@/components/ui/common/StatusPill";
import QuickAction from "@/components/ui/buttons/QuickAction";
import StatCard from "@/components/ui/cards/StatCard";
import DatePicker from "@/components/ui/forms/DatePicker";
import SearchInput from "@/components/ui/forms/SearchInput";
import { formatRupiah } from "@/shared/unit-features/pesanan/utils/orders.utils";
import type { MarketplaceOrder, MarketplaceOrderFilter, MarketplaceOrderSummary } from "../types/MarketplaceOrders.types";
import { formatMarketplaceDate, getMarketplaceOrderStage, getMarketplaceStageColor, getMarketplaceStageLabel } from "../utils/marketplace-orders.utils";

type Props = {
  contextUuid: string;
  orders: MarketplaceOrder[];
  summary: MarketplaceOrderSummary;
  entityLabel: string;
  filter: MarketplaceOrderFilter;
  loading: boolean;
  error: string | null;
  onFilterChange: (filter: MarketplaceOrderFilter) => void;
  onRetry: () => void;
};

const PERIODS = [
  { value: "TODAY", label: "Hari ini" },
  { value: "LAST_7_DAYS", label: "7 hari" },
  { value: "THIS_MONTH", label: "Bulan ini" },
  { value: "ALL", label: "Semua" },
  { value: "CUSTOM", label: "Rentang tanggal" },
] as const;

const STAGES = [
  { value: "WAITING_SHIPPING_QUOTE", label: "Perlu konfirmasi ongkir" },
  { value: "WAITING_PAYMENT", label: "Menunggu pembayaran" },
  { value: "PAID", label: "Sudah dibayar" },
  { value: "PROCESSING", label: "Sedang diproses" },
  { value: "SHIPPED", label: "Dikirim" },
  { value: "IN_TRANSIT", label: "Dalam perjalanan" },
  { value: "COMPLETED", label: "Selesai" },
  { value: "CANCELLED", label: "Dibatalkan" },
  { value: "OTHER", label: "Perlu ditinjau" },
] as const;

function formatShortDate(value: string) {
  if (!value) return "Pilih tanggal";
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${value}T00:00:00`));
}

export default function MarketplaceOrderList({
  contextUuid,
  orders,
  summary,
  entityLabel,
  filter,
  loading,
  error,
  onFilterChange,
  onRetry,
}: Props) {
  const router = useRouter();
  const patchFilter = (patch: Partial<MarketplaceOrderFilter>) => onFilterChange({ ...filter, ...patch });
  const resetFilters = () => onFilterChange({ search: "", stage: "", period: "THIS_MONTH", dateFrom: "", dateTo: "" });

  return (
    <div className="space-y-5">
      <section aria-label="Ringkasan pesanan marketplace">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--primary)]">Ringkasan Periode</p>
            <h2 className="mt-1 text-lg font-black tracking-tight text-[var(--fg)]">Informasi Pesanan</h2>
          </div>
          {!loading && <span className="text-xs text-[var(--text-soft)]">{summary.total} pesanan</span>}
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          <StatCard title="Total Pesanan" value={loading ? "—" : summary.total} note="Pada periode terpilih" icon={<ShoppingBag />} variant="neutral" size="md" />
          <StatCard title="Menunggu Pembayaran" value={loading ? "—" : summary.waitingPayment} note="Perlu ditindaklanjuti" icon={<Clock3 />} variant="warning" size="md" />
          <StatCard title="Konfirmasi Ongkir" value={loading ? "—" : summary.waitingShippingQuote} note="Produk rakitan menunggu penawaran" icon={<Truck />} variant="warning" size="md" />
          <StatCard title="Sudah Dibayar" value={loading ? "—" : summary.paid} note="Siap diproses" icon={<CircleDollarSign />} variant="success" size="md" />
          <StatCard title="Sedang Diproses" value={loading ? "—" : summary.processing} note="Pesanan berjalan" icon={<Package />} variant="info" size="md" />
          <StatCard title="Dalam Pengiriman" value={loading ? "—" : summary.shipping} note="Dikirim atau dalam perjalanan" icon={<Truck />} variant="info" size="md" />
          <StatCard title="Pesanan Selesai" value={loading ? "—" : summary.completed} note="Berhasil diselesaikan" icon={<BadgeCheck />} variant="success" size="md" />
          <StatCard title="Dibatalkan" value={loading ? "—" : summary.cancelled} note="Pesanan batal / ditolak" icon={<Ban />} variant="danger" size="md" />
        </div>
      </section>

      <GlassCard className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-sm font-bold text-[var(--fg)]">Cari dan filter pesanan</h2>
            <p className="mt-1 text-xs text-[var(--text-soft)]">Periode mengatur daftar dan ringkasan di atas.</p>
          </div>
          <button type="button" onClick={resetFilters} className="inline-flex w-fit items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-[var(--text-soft)] transition hover:bg-[var(--surface-soft)] hover:text-[var(--primary)]">
            <RotateCcw size={13} /> Atur ulang
          </button>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter periode pesanan">
          {PERIODS.map((period) => {
            const active = filter.period === period.value;
            return (
              <button
                key={period.value}
                type="button"
                aria-pressed={active}
                onClick={() => patchFilter({ period: period.value })}
                className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${active ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm" : "border-[var(--border-soft)] bg-[var(--card)] text-[var(--text-soft)] hover:border-[var(--primary)]/40 hover:text-[var(--primary)]"}`}
              >
                {period.label}
              </button>
            );
          })}
        </div>

        {filter.period === "CUSTOM" && (
          <div className="grid gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/60 p-3 sm:grid-cols-2">
            <DatePicker
              label="Dari tanggal"
              value={filter.dateFrom}
              maxDate={filter.dateTo ? new Date(`${filter.dateTo}T23:59:59`) : undefined}
              onChange={(dateFrom) => patchFilter({ dateFrom: dateFrom ?? "" })}
              placeholder="Pilih tanggal awal"
              icon={<CalendarDays size={16} />}
            />
            <DatePicker
              label="Sampai tanggal"
              value={filter.dateTo}
              minDate={filter.dateFrom ? new Date(`${filter.dateFrom}T00:00:00`) : undefined}
              onChange={(dateTo) => patchFilter({ dateTo: dateTo ?? "" })}
              placeholder="Pilih tanggal akhir"
              icon={<CalendarDays size={16} />}
            />
            <p className="text-[11px] text-[var(--text-soft)] sm:col-span-2">
              {filter.dateFrom && filter.dateTo
                ? `${formatShortDate(filter.dateFrom)} — ${formatShortDate(filter.dateTo)}`
                : filter.dateFrom
                  ? `Mulai ${formatShortDate(filter.dateFrom)}`
                  : filter.dateTo
                    ? `Sampai ${formatShortDate(filter.dateTo)}`
                    : "Pilih tanggal awal dan akhir untuk menampilkan pesanan."}
            </p>
          </div>
        )}

        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(210px,280px)]">
          <SearchInput
            value={filter.search}
            onChange={(search) => patchFilter({ search })}
            placeholder="Cari nomor pesanan atau pelanggan"
            aria-label="Cari nomor pesanan atau pelanggan"
            className="w-full"
          />
          <select
            aria-label="Filter status pesanan"
            value={filter.stage}
            onChange={(event) => patchFilter({ stage: event.target.value as MarketplaceOrderFilter["stage"] })}
            className="h-11 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--surface)] px-3 text-sm text-[var(--fg)] outline-none transition focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--brand-primary-soft)]"
          >
            <option value="">Semua status</option>
            {STAGES.map((stage) => <option key={stage.value} value={stage.value}>{stage.label}</option>)}
          </select>
        </div>
      </GlassCard>

      <GlassCard className="overflow-hidden !p-0">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-soft)] px-4 py-4 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <IconWrapper icon={Package} variant="primary" size={18} />
            <div className="min-w-0">
              <h2 className="font-semibold text-[var(--fg)]">Pesanan dari Marketplace</h2>
              <p className="truncate text-xs text-[var(--text-soft)]">{entityLabel}</p>
            </div>
          </div>
          <span className="shrink-0 text-xs font-semibold text-[var(--text-soft)]">{loading ? "Memuat…" : `${orders.length} dari ${summary.total}`}</span>
        </div>

        <div className="divide-y divide-[var(--border-soft)]">
          {loading ? (
            <div className="space-y-3 p-5" aria-label="Memuat pesanan">
              {[1, 2, 3].map((item) => <div key={item} className="h-[68px] animate-pulse rounded-xl bg-[var(--surface-soft)]" />)}
            </div>
          ) : error ? (
            <div className="p-8 text-center">
              <p className="text-sm text-red-500">{error}</p>
              <QuickAction label="Coba lagi" onClick={onRetry} className="mt-3" />
            </div>
          ) : orders.length === 0 ? (
            <div className="p-10 text-center">
              <Package className="mx-auto mb-3 text-[var(--text-soft)]" size={28} />
              <p className="font-semibold text-[var(--fg)]">{filter.period === "CUSTOM" && !filter.dateFrom && !filter.dateTo ? "Pilih rentang tanggal" : "Pesanan tidak ditemukan"}</p>
              <p className="mt-1 text-sm text-[var(--text-soft)]">{filter.period === "CUSTOM" && !filter.dateFrom && !filter.dateTo ? "Tentukan tanggal awal atau akhir untuk menampilkan pesanan." : "Ubah periode atau filter untuk melihat pesanan lain."}</p>
            </div>
          ) : orders.map((order) => {
            const stage = getMarketplaceOrderStage(order);
            return (
              <article key={order.id}>
                <button
                  type="button"
                  onClick={() => router.push(`/dashboard/${contextUuid}/pesanan-marketplace/${encodeURIComponent(order.id)}`)}
                  aria-label={`Lihat detail pesanan ${order.order_number}`}
                  className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[var(--surface-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--primary)] sm:gap-4 sm:px-5"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><ShoppingBag size={17} /></span>
                  <span className="min-w-0">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="max-w-[55%] shrink-0 truncate text-sm font-bold text-[var(--fg)]">{order.order_number}</span>
                      <span className="shrink-0 text-[var(--text-soft)]">·</span>
                      <span className="min-w-0 flex-1 truncate text-xs font-medium text-[var(--text-soft)]">{order.customer_name || "Pelanggan"}</span>
                    </span>
                    <span className="mt-1 flex min-w-0 items-center gap-x-2 overflow-hidden text-[10px] text-[var(--text-soft)] sm:text-xs">
                      <span className="shrink-0">{formatMarketplaceDate(order.order_date ?? order.created_at)}</span>
                      {order.customer_phone && <span className="hidden truncate sm:inline">· {order.customer_phone}</span>}
                      {order.shipping_courier && <span className="hidden truncate lg:inline">· {order.shipping_courier}{order.shipping_service ? ` ${order.shipping_service}` : ""}</span>}
                    </span>
                  </span>
                  <span className="flex flex-col items-end gap-1.5">
                    <StatusPill color={getMarketplaceStageColor(stage)} label={getMarketplaceStageLabel(stage)} size="sm" />
                    <span className="text-xs font-extrabold tabular-nums text-[var(--fg)] sm:text-sm">{formatRupiah(order.total_amount)}</span>
                    <ChevronRight size={14} className="hidden text-[var(--text-soft)] sm:block" />
                  </span>
                </button>
              </article>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
}
