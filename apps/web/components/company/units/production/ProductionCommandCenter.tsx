// ========================================================================
// apps\web\components\company\units\production\ProductionCommandCenter.tsx
// ========================================================================

"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock3,
  Factory,
  PackageCheck,
  Play,
  RefreshCw,
  Search,
  ShieldCheck,
  Truck,
  UserRound,
} from "lucide-react";

import BaseModal from "@/components/modals/BaseModal";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SearchInput from "@/components/ui/forms/SearchInput";
import StatCard from "@/components/ui/cards/StatCard";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";

type Stage = "queue" | "process" | "qc" | "packing" | "done";
type StageFilter = Stage | "all";

type Item = {
  id: string;
  product: string;
  qty: number;
  unit: string;
  stage: Stage;
  pic: string;
};

type Order = {
  id: string;
  code: string;
  customer: string;
  deadline?: string;
  pickupTime?: string;
  items: Item[];
  stage: Stage;
  pic: string;
};

type ApiRow = {
  order_id?: string | number;
  order_number?: string;
  customer_name?: string;
  pickup_date?: string;
  pickup_time?: string;
  order_item_id?: string | number;
  id?: string | number;
  product_name?: string;
  quantity?: string | number;
  unit_name?: string;
  unit?: string;
  production_status?: string;
  qc_status?: string;
  packing_status?: string;
  production_pic?: string;
};

type PendingUpdate = {
  item: Item;
  orderCode: string;
};

const STATUS_ORDER: Stage[] = ["queue", "process", "qc", "packing", "done"];

const STAGES: { key: StageFilter; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "queue", label: "Antrean" },
  { key: "process", label: "Produksi" },
  { key: "qc", label: "Quality check" },
  { key: "packing", label: "Pengemasan" },
  { key: "done", label: "Selesai" },
];

const TIMELINE_STEPS = [
  { key: "queue", label: "Antrean", icon: Clock3 },
  { key: "process", label: "Produksi", icon: Play },
  { key: "qc", label: "QC", icon: ShieldCheck },
  { key: "packing", label: "Pengemasan", icon: Truck },
  { key: "done", label: "Selesai", icon: CheckCircle2 },
] as const;

const STAGE_WEIGHT: Record<Stage, number> = {
  queue: 20,
  process: 45,
  qc: 70,
  packing: 90,
  done: 100,
};

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"
).replace(/\/$/, "");

function readAccessToken() {
  try {
    return (
      localStorage.getItem("access_token") ||
      localStorage.getItem("token") ||
      ""
    );
  } catch {
    return "";
  }
}

function mapStage(
  productionStatus?: string,
  qcStatus?: string,
  packingStatus?: string,
): Stage {
  const production = String(productionStatus || "").toLowerCase();
  const qc = String(qcStatus || "").toLowerCase();
  const packing = String(packingStatus || "").toLowerCase();

  if (["done", "complete", "completed", "finished"].includes(production)) {
    return "done";
  }
  if (["packed", "done", "complete", "completed"].includes(packing)) {
    return "done";
  }
  if (["packing", "in_packing"].includes(production) || packing === "packing") {
    return "packing";
  }
  if (["qc", "quality_control"].includes(production) || ["checking", "passed"].includes(qc)) {
    return "qc";
  }
  if (["process", "processing", "in_production"].includes(production)) {
    return "process";
  }
  return "queue";
}

function getOrderStage(items: Item[]): Stage {
  if (!items.length) return "queue";
  if (items.every((item) => item.stage === "done")) return "done";
  return items.reduce((earliest, item) =>
    STATUS_ORDER.indexOf(item.stage) < STATUS_ORDER.indexOf(earliest)
      ? item.stage
      : earliest,
  items[0].stage);
}

function getProgress(items: Item[]) {
  if (!items.length) return 0;
  const total = items.reduce((sum, item) => sum + STAGE_WEIGHT[item.stage], 0);
  return Math.round(total / items.length);
}

function parseLocalDeadline(deadline?: string, time?: string) {
  if (!deadline) return null;
  const match = deadline.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) {
    const parsed = new Date(deadline);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const [, year, month, day] = match;
  const [hour = "23", minute = "59", second = "59"] = (time || "23:59:59").split(":");
  return new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second));
}

function formatDate(deadline?: string, time?: string) {
  if (!deadline) return "Belum dijadwalkan";
  const date = parseLocalDeadline(deadline, time);
  if (!date) return "Tanggal tidak valid";
  const label = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
  return time ? `${label} · ${time}` : label;
}

function getCountdown(deadline?: string, time?: string, now = Date.now()) {
  const target = parseLocalDeadline(deadline, time)?.getTime();
  if (!target) return { text: "Belum dijadwalkan", late: false };

  const delta = target - now;
  const seconds = Math.floor(Math.abs(delta) / 1000);
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  return {
    late: delta < 0,
    text: delta < 0
      ? `Terlambat ${days}h ${hours}j`
      : days > 0
        ? `${days}h ${hours}j lagi`
        : `${hours}j ${minutes}m lagi`,
  };
}

function getCurrentIndex(stage: Stage) {
  return STATUS_ORDER.indexOf(stage);
}

function StageStepper({
  stage,
  onAdvance,
}: {
  stage: Stage;
  onAdvance?: (next: Stage) => void;
}) {
  const current = getCurrentIndex(stage);

  return (
    <div className="grid grid-cols-5 gap-1">
      {TIMELINE_STEPS.map((step, index) => {
        const Icon = step.icon;
        const done = index < current;
        const active = index === current;
        const next = index === current + 1;

        return (
          <button
            key={step.key}
            type="button"
            disabled={!onAdvance || !next}
            onClick={(event) => {
              event.stopPropagation();
              if (next) onAdvance?.(step.key);
            }}
            aria-label={next && onAdvance ? `Lanjutkan ke ${step.label}` : step.label}
            className={`group flex min-w-0 flex-col items-center gap-1 rounded-xl px-0.5 py-1.5 transition ${
              next && onAdvance
                ? "cursor-pointer hover:bg-[var(--brand-primary-soft)]"
                : "cursor-default"
            }`}
          >
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full border transition sm:h-8 sm:w-8 ${
                done
                  ? "border-[var(--success)] bg-[var(--success)] text-white"
                  : active
                    ? "border-[var(--primary)] bg-[var(--brand-primary-soft)] text-[var(--primary)]"
                    : next
                      ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)] group-hover:scale-105"
                      : "border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--text-soft)]"
              }`}
            >
              {done ? <CheckCircle2 size={14} /> : <Icon size={14} />}
            </span>
            <span className={`max-w-full truncate text-[9px] font-semibold ${active || done ? "text-[var(--fg)]" : "text-[var(--text-soft)]"}`}>
              {step.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function OrderCard({
  order,
  unitId,
  open,
  now,
  onToggle,
  onAskUpdate,
}: {
  order: Order;
  unitId: string;
  open: boolean;
  now: number;
  onToggle: () => void;
  onAskUpdate: (item: Item, orderCode: string, next: Stage) => void;
}) {
  const progress = getProgress(order.items);
  const completed = order.items.filter((item) => item.stage === "done").length;
  const quantity = order.items.reduce((sum, item) => sum + item.qty, 0);
  const countdown = getCountdown(order.deadline, order.pickupTime, now);

  return (
    <GlassCard className="overflow-hidden p-0">
      <div className="space-y-4 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-base font-bold text-[var(--fg)]">{order.code}</p>
            <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-[var(--text-soft)]">
              <UserRound size={13} className="shrink-0" /> {order.customer}
            </p>
          </div>
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${
              order.stage === "done"
                ? "bg-[color-mix(in_srgb,var(--success)_12%,transparent)] text-[var(--success)]"
                : "bg-[var(--brand-primary-soft)] text-[var(--primary)]"
            }`}
          >
            {order.stage === "done" ? <CheckCircle2 size={12} /> : <Clock3 size={12} />}
            {STAGES.find((stage) => stage.key === order.stage)?.label}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-3 text-center">
          <div>
            <p className="text-sm font-bold text-[var(--fg)]">{order.items.length}</p>
            <p className="text-[9px] font-medium text-[var(--text-soft)]">Jenis item</p>
          </div>
          <div className="border-x border-[var(--border-soft)]">
            <p className="text-sm font-bold text-[var(--fg)]">{quantity}</p>
            <p className="text-[9px] font-medium text-[var(--text-soft)]">Total kuantitas</p>
          </div>
          <div>
            <p className="text-sm font-bold text-[var(--fg)]">{completed}/{order.items.length}</p>
            <p className="text-[9px] font-medium text-[var(--text-soft)]">Item selesai</p>
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-[10px]">
            <span className="font-semibold text-[var(--text-soft)]">Progres pesanan</span>
            <span className="font-bold text-[var(--primary)]">{progress}%</span>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-[var(--surface-soft)]"
            role="progressbar"
            aria-label={`Progres ${order.code}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div className="h-full rounded-full bg-[var(--primary)] transition-[width] duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-soft)] px-3 py-2.5">
          <div className="min-w-0">
            <p className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">Batas pengambilan</p>
            <p className="mt-0.5 truncate text-xs font-semibold text-[var(--fg)]">{formatDate(order.deadline, order.pickupTime)}</p>
          </div>
          <span className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-bold ${countdown.late ? "bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] text-[var(--danger)]" : "bg-[var(--brand-primary-soft)] text-[var(--primary)]"}`}>
            {countdown.text}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] text-xs font-semibold text-[var(--fg)] transition hover:border-[var(--primary)] hover:bg-[var(--brand-primary-soft)] hover:text-[var(--primary)]"
        >
          {open ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
          {open ? "Tutup detail item" : "Lihat detail item"}
        </button>
      </div>

      {open && (
        <div className="space-y-3 border-t border-[var(--border-soft)] bg-[var(--surface-soft)] p-4 sm:p-5">
          {order.items.map((item) => (
            <div key={item.id} className="rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] p-3 sm:p-4">
              <Link
                href={`/dashboard/${encodeURIComponent(unitId)}/jasa-produksi/proses-produksi/${encodeURIComponent(item.id)}`}
                className="flex items-start justify-between gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-[var(--fg)]">{item.product}</span>
                  <span className="mt-1 block text-[10px] text-[var(--text-soft)]">PIC: {item.pic}</span>
                </span>
                <span className="shrink-0 text-xs font-semibold text-[var(--text-soft)]">{item.qty} {item.unit}</span>
              </Link>

              <div className="mt-3 border-t border-[var(--border-soft)] pt-2">
                <StageStepper
                  stage={item.stage}
                  onAdvance={(next) => onAskUpdate(item, order.code, next)}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  );
}

export default function ProductionCommandCenter({ unitId }: { unitId: string }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeStage, setActiveStage] = useState<StageFilter>("all");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<PendingUpdate | null>(null);
  const [nextStatus, setNextStatus] = useState<Stage | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const loadOrders = useCallback(async (signal?: AbortSignal) => {
    if (!unitId) {
      setOrders([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = readAccessToken();
      const response = await fetch(
        `${API_URL}/production/${encodeURIComponent(unitId)}/orders`,
        {
          method: "GET",
          credentials: "include",
          signal,
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        },
      );

      if (!response.ok) throw new Error("Pesanan produksi gagal dimuat.");
      const json = await response.json();
      const raw: ApiRow[] = Array.isArray(json?.data) ? json.data : [];
      const grouped = new Map<string, Order>();

      raw.forEach((row) => {
        const orderId = String(row.order_id ?? row.order_number ?? "");
        if (!orderId) return;

        let order = grouped.get(orderId);
        if (!order) {
          order = {
            id: orderId,
            code: row.order_number || "—",
            customer: row.customer_name || "Pelanggan",
            deadline: row.pickup_date || "",
            pickupTime: row.pickup_time || "",
            items: [],
            stage: "queue",
            pic: row.production_pic || "Belum ditentukan",
          };
          grouped.set(orderId, order);
        }

        const numericQuantity = Number(row.quantity || 0);
        order.items.push({
          id: String(row.order_item_id ?? row.id ?? `${orderId}-${order.items.length}`),
          product: row.product_name || "Produk tanpa nama",
          qty: Number.isFinite(numericQuantity) ? numericQuantity : 0,
          unit: row.unit_name || row.unit || "unit",
          stage: mapStage(row.production_status, row.qc_status, row.packing_status),
          pic: row.production_pic || order.pic,
        });
        order.stage = getOrderStage(order.items);
      });

      setOrders(Array.from(grouped.values()));
    } catch (loadError) {
      if (loadError instanceof Error && loadError.name === "AbortError") return;
      console.error("Gagal memuat command center produksi:", loadError);
      setOrders([]);
      setError("Data produksi belum dapat dimuat. Periksa koneksi lalu coba lagi.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [unitId]);

  useEffect(() => {
    const controller = new AbortController();
    void loadOrders(controller.signal);
    return () => controller.abort();
  }, [loadOrders]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStage = activeStage === "all" || order.stage === activeStage;
      const searchable = `${order.code} ${order.customer} ${order.items.map((item) => item.product).join(" ")}`.toLowerCase();
      return matchesStage && (!query || searchable.includes(query));
    });
  }, [orders, search, activeStage]);

  const stageCount = (stage: Stage) => orders.filter((order) => order.stage === stage).length;

  function askUpdate(item: Item, orderCode: string, status: Stage) {
    setSelected({ item, orderCode });
    setNextStatus(status);
    setConfirmOpen(true);
    setError("");
  }

  async function confirmUpdate() {
    if (!selected || !nextStatus || updating) return;

    setUpdating(true);
    setError("");

    try {
      const token = readAccessToken();
      const response = await fetch(
        `${API_URL}/production/${encodeURIComponent(selected.item.id)}/status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ status: nextStatus }),
        },
      );

      if (!response.ok) throw new Error("Status produksi gagal diperbarui.");
      setConfirmOpen(false);
      setSelected(null);
      setNextStatus(null);
      await loadOrders();
    } catch (updateError) {
      console.error("Gagal memperbarui status produksi:", updateError);
      setError("Status belum tersimpan. Silakan coba kembali.");
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return (
      <div className="grid min-h-64 place-items-center rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] text-sm font-medium text-[var(--text-soft)]">
        <div className="flex items-center gap-3">
          <RefreshCw size={17} className="animate-spin text-[var(--primary)]" />
          Memuat command center produksi…
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16">
      <PageHeader
        title="Production Command Center"
        subtitle="Pantau antrean, progres produksi, kualitas, dan tenggat pesanan dalam satu tempat."
        icon={Factory}
        badge="LIVE OPERATIONS"
        gradient
        actions={
          <button
            type="button"
            onClick={() => void loadOrders()}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3 text-xs font-semibold text-[var(--fg)] shadow-sm transition hover:border-[var(--primary)] hover:bg-[var(--brand-primary-soft)] hover:text-[var(--primary)]"
          >
            <RefreshCw size={14} />
            Segarkan
          </button>
        }
      />

      {error && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-[color-mix(in_srgb,var(--danger)_24%,transparent)] bg-[color-mix(in_srgb,var(--danger)_6%,var(--card))] p-4 text-sm text-[var(--danger)]">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5 xl:gap-4">
        <StatCard title="Antrean" value={stageCount("queue")} />
        <StatCard title="Produksi" value={stageCount("process")} />
        <StatCard title="Quality check" value={stageCount("qc")} />
        <StatCard title="Pengemasan" value={stageCount("packing")} />
        <StatCard title="Selesai" value={stageCount("done")} />
      </div>

      <InteractiveCard className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-sm font-bold text-[var(--fg)]">Filter pesanan</h2>
            <p className="mt-1 text-xs text-[var(--text-soft)]">
              {filteredOrders.length} dari {orders.length} pesanan
            </p>
          </div>
          <div className="w-full lg:max-w-sm">
            <SearchInput
              placeholder="Cari order, pelanggan, atau produk…"
              value={search}
              onChange={setSearch}
            />
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Filter status pesanan">
          {STAGES.map((stage) => {
            const selectedFilter = activeStage === stage.key;
            const amount = stage.key === "all" ? orders.length : stageCount(stage.key);
            return (
              <button
                key={stage.key}
                type="button"
                role="tab"
                aria-selected={selectedFilter}
                onClick={() => setActiveStage(stage.key)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                  selectedFilter
                    ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm"
                    : "border-[var(--border-soft)] bg-[var(--card)] text-[var(--text-soft)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
                }`}
              >
                {stage.label}
                <span className={`rounded-full px-1.5 py-0.5 text-[9px] ${selectedFilter ? "bg-white/15" : "bg-[var(--surface-soft)]"}`}>
                  {amount}
                </span>
              </button>
            );
          })}
        </div>
      </InteractiveCard>

      {filteredOrders.length === 0 ? (
        <GlassCard className="grid min-h-64 place-items-center p-8 text-center">
          <div>
            <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--primary)]">
              <Search size={20} />
            </span>
            <h2 className="text-sm font-bold text-[var(--fg)]">
              {orders.length ? "Tidak ada hasil yang cocok" : "Belum ada pesanan produksi"}
            </h2>
            <p className="mt-1 max-w-sm text-xs text-[var(--text-soft)]">
              {orders.length
                ? "Ubah kata kunci pencarian atau pilih status lain."
                : "Pesanan yang masuk ke proses produksi akan tampil di sini."}
            </p>
          </div>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 2xl:grid-cols-3">
          {filteredOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              unitId={unitId}
              open={Boolean(expanded[order.id])}
              now={now}
              onToggle={() =>
                setExpanded((current) => ({
                  ...current,
                  [order.id]: !current[order.id],
                }))
              }
              onAskUpdate={askUpdate}
            />
          ))}
        </div>
      )}

      <BaseModal
        open={confirmOpen}
        onClose={() => {
          if (!updating) setConfirmOpen(false);
        }}
        title="Konfirmasi perubahan status"
      >
        <div className="space-y-5 text-[var(--fg)]">
          <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">
              {selected?.orderCode || "Pesanan"}
            </p>
            <p className="mt-1 text-sm font-bold">{selected?.item.product}</p>
            <p className="mt-3 text-xs text-[var(--text-soft)]">Status berikutnya</p>
            <p className="mt-1 text-sm font-bold text-[var(--primary)]">
              {TIMELINE_STEPS.find((step) => step.key === nextStatus)?.label || nextStatus}
            </p>
          </div>
          <p className="text-xs leading-5 text-[var(--text-soft)]">
            Pembaruan ini akan dicatat pada perjalanan produksi pesanan.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={updating}
              onClick={() => setConfirmOpen(false)}
              className="h-10 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-4 text-xs font-semibold text-[var(--fg)] transition hover:bg-[var(--surface-soft)] disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={updating}
              onClick={() => void confirmUpdate()}
              className="h-10 rounded-xl bg-[var(--primary)] px-4 text-xs font-semibold text-[var(--primary-foreground)] shadow-sm transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
            >
              {updating ? "Menyimpan…" : "Ya, perbarui"}
            </button>
          </div>
        </div>
      </BaseModal>
    </div>
  );
}