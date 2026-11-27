
//apps\web\components\company\units\production\ProductionTimeline.tsx

"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Factory,
  PackageCheck,
  Search,
  ShieldCheck,
  UserRound,
  Boxes,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import BaseModal from "@/components/modals/BaseModal";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";
import SearchInput from "@/components/ui/forms/SearchInput";
import StatusPill from "@/components/ui/common/StatusPill";

type Props = {
  unitId: string;
};

type ProductionStatus =
  | "queue"
  | "process"
  | "qc"
  | "packing"
  | "done";

type Row = {
  order_item_id: string;
  order_id: string;
  order_number: string;
  customer_name: string;
  production_pic?: string;
  product_name: string;
  quantity: number | string;
  production_status: string;
  pickup_date?: string;
  pickup_time?: string;
  created_at?: string;
  production_started_at?: string;
  qc_checked_at?: string;
  packed_at?: string;
  production_finished_at?: string;
};

const STATUS_ORDER: ProductionStatus[] = [
  "queue",
  "process",
  "qc",
  "packing",
  "done",
];

const TIMELINE_STEPS = [
  { key: "queue", label: "Antrean", icon: Clock3 },
  { key: "process", label: "Produksi", icon: Factory },
  { key: "qc", label: "Quality check", icon: ShieldCheck },
  { key: "packing", label: "Pengemasan", icon: Boxes },
  { key: "done", label: "Selesai", icon: CheckCircle2 },
] as const;

const STATUS_TIME_FIELD: Record<ProductionStatus, "created_at" | "production_started_at" | "qc_checked_at" | "packed_at" | "production_finished_at" | null> = {
  queue: "created_at",
  process: "production_started_at",
  qc: "qc_checked_at",
  packing: "packed_at",
  done: "production_finished_at",
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

function normalizeStatus(status?: string): ProductionStatus {
  const normalized = String(status || "queue").toLowerCase();
  return STATUS_ORDER.includes(normalized as ProductionStatus)
    ? (normalized as ProductionStatus)
    : "queue";
}

function formatDate(date?: string, time?: string) {
  if (!date) return "Belum dijadwalkan";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Tanggal tidak valid";

  const formattedDate = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);

  return time ? `${formattedDate} · ${time}` : formattedDate;
}

function formatTimestamp(value?: string) {
  if (!value) return "Menunggu";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Waktu tidak valid";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getProgress(status: string) {
  const index = STATUS_ORDER.indexOf(normalizeStatus(status));
  return Math.round(((index + 1) / STATUS_ORDER.length) * 100);
}

function ProductionStepper({
  status,
  onAdvance,
}: {
  status: string;
  onAdvance?: (status: ProductionStatus) => void;
}) {
  const currentIndex = STATUS_ORDER.indexOf(normalizeStatus(status));

  return (
    <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
      {TIMELINE_STEPS.map((step, index) => {
        const Icon = step.icon;
        const complete = index < currentIndex;
        const current = index === currentIndex;
        const next = index === currentIndex + 1;
        const canAdvance = Boolean(onAdvance && next);

        return (
          <button
            key={step.key}
            type="button"
            disabled={!canAdvance}
            onClick={(event) => {
              event.stopPropagation();
              if (canAdvance) onAdvance?.(step.key);
            }}
            aria-label={
              canAdvance
                ? `Lanjutkan ke ${step.label}`
                : `${step.label}${complete ? ", selesai" : current ? ", sedang berjalan" : ""}`
            }
            className={`group flex min-w-0 flex-col items-center gap-1.5 rounded-xl px-1 py-2 text-center transition ${
              canAdvance
                ? "cursor-pointer hover:bg-[var(--brand-primary-soft)]"
                : "cursor-default"
            } disabled:opacity-100`}
          >
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full border transition sm:h-9 sm:w-9 ${
                complete
                  ? "border-[var(--success)] bg-[var(--success)] text-white"
                  : current
                    ? "border-[var(--primary)] bg-[var(--brand-primary-soft)] text-[var(--primary)] ring-2 ring-[var(--brand-primary-soft)]"
                    : next
                      ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)] group-hover:scale-105"
                      : "border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--text-soft)]"
              }`}
            >
              {complete ? <CheckCircle2 size={16} /> : <Icon size={15} />}
            </span>
            <span
              className={`max-w-full truncate text-[9px] font-semibold sm:text-[10px] ${
                current || complete
                  ? "text-[var(--fg)]"
                  : "text-[var(--text-soft)]"
              }`}
            >
              {step.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-primary-soft)] text-[var(--primary)]">
        <Icon size={15} />
      </span>
      <div className="min-w-0">
        <p className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">
          {label}
        </p>
        <p className="mt-0.5 truncate text-xs font-medium text-[var(--fg)]">
          {value || "—"}
        </p>
      </div>
    </div>
  );
}

export default function ProductionTimeline({ unitId }: Props) {
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<Row[]>([]);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<Row | null>(null);
  const [nextStatus, setNextStatus] = useState<ProductionStatus | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!unitId) {
      setRows([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    async function loadOrders() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_URL}/production/${encodeURIComponent(unitId)}/orders`,
          {
            credentials: "include",
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw new Error("Data produksi gagal dimuat.");
        }

        const json = await response.json();
        const data: Row[] = Array.isArray(json?.data) ? json.data : [];

        setRows(data);
        setSelectedId((current) =>
          data.some((row) => row.order_item_id === current)
            ? current
            : data[0]?.order_item_id || "",
        );
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") {
          return;
        }
        console.error("Gagal memuat timeline produksi:", loadError);
        setRows([]);
        setError("Data produksi belum dapat dimuat. Silakan coba lagi.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadOrders();
    return () => controller.abort();
  }, [unitId]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return rows;

    return rows.filter((row) =>
      `${row.order_number} ${row.customer_name} ${row.product_name}`
        .toLowerCase()
        .includes(query),
    );
  }, [rows, search]);

  const selected =
    filtered.find((row) => row.order_item_id === selectedId) ||
    filtered[0] ||
    null;

  const count = (status: ProductionStatus) =>
    rows.filter((row) => normalizeStatus(row.production_status) === status)
      .length;

  function askUpdate(row: Row, status: ProductionStatus) {
    setSelectedRow(row);
    setNextStatus(status);
    setConfirmOpen(true);
    setError("");
  }

  async function confirmUpdate() {
    if (!selectedRow || !nextStatus || updating) return;

    const previousRows = rows;
    const now = new Date().toISOString();
    const timeField = STATUS_TIME_FIELD[nextStatus];

    setUpdating(true);
    setError("");
    setRows((current) =>
      current.map((row) =>
        row.order_item_id === selectedRow.order_item_id
          ? {
              ...row,
              production_status: nextStatus,
              ...(timeField ? { [timeField]: now } : {}),
            }
          : row,
      ),
    );

    try {
      const response = await fetch(
        `${API_URL}/production/${encodeURIComponent(selectedRow.order_id)}/status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        },
      );

      if (!response.ok) {
        throw new Error("Status produksi gagal diperbarui.");
      }

      setConfirmOpen(false);
      setSelectedRow(null);
      setNextStatus(null);
    } catch (updateError) {
      console.error("Gagal memperbarui status produksi:", updateError);
      setRows(previousRows);
      setError("Status tidak berhasil disimpan. Periksa koneksi lalu coba lagi.");
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return (
      <div className="grid min-h-56 place-items-center rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] text-sm font-medium text-[var(--text-soft)]">
        Memuat timeline produksi…
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title="Production Timeline"
        subtitle="Pantau progres, jadwal, dan riwayat setiap pesanan produksi."
        icon={Factory}
        badge="OPERASIONAL"
        gradient
      />

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[color-mix(in_srgb,var(--danger)_25%,transparent)] bg-[color-mix(in_srgb,var(--danger)_7%,var(--card))] px-4 py-3 text-sm text-[var(--danger)]"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">
        <StatCard title="Total Job" value={rows.length} />
        <StatCard title="Antrean" value={count("queue")} />
        <StatCard title="Produksi" value={count("process")} />
        <StatCard title="Selesai" value={count("done")} />
      </div>

      <GlassCard className="p-3 sm:p-4">
        <SearchInput
          placeholder="Cari nomor order, customer, atau produk…"
          value={search}
          onChange={setSearch}
        />
      </GlassCard>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.35fr)] xl:gap-6">
        <section aria-label="Daftar pesanan produksi" className="space-y-3">
          {filtered.length === 0 ? (
            <GlassCard className="p-8 text-center">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--primary)]">
                <Search size={19} />
              </div>
              <p className="text-sm font-semibold text-[var(--fg)]">
                {rows.length ? "Pesanan tidak ditemukan" : "Belum ada pesanan produksi"}
              </p>
              <p className="mt-1 text-xs text-[var(--text-soft)]">
                {rows.length
                  ? "Coba kata kunci atau nomor order yang berbeda."
                  : "Pesanan produksi akan muncul di sini."}
              </p>
            </GlassCard>
          ) : (
            filtered.map((row) => {
              const active = selected?.order_item_id === row.order_item_id;
              const progress = getProgress(row.production_status);

              return (
                <InteractiveCard
                  key={row.order_item_id}
                  onClick={() => setSelectedId(row.order_item_id)}
                  className={`cursor-pointer border p-4 transition ${
                    active
                      ? "border-[var(--primary)] ring-2 ring-[var(--brand-primary-soft)]"
                      : "border-[var(--border-soft)]"
                  }`}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[var(--fg)] sm:text-base">
                          {row.order_number}
                        </p>
                        <p className="mt-1 truncate text-xs text-[var(--text-soft)]">
                          {row.product_name}
                        </p>
                      </div>
                      <StatusPill status={normalizeStatus(row.production_status)} />
                    </div>

                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="truncate font-medium text-[var(--fg)]">
                        {row.customer_name}
                      </span>
                      <span className="shrink-0 text-[var(--text-soft)]">
                        Qty {row.quantity}
                      </span>
                    </div>

                    <div
                      className="h-1.5 overflow-hidden rounded-full bg-[var(--surface-soft)]"
                      role="progressbar"
                      aria-valuenow={progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`Progres produksi ${progress}%`}
                    >
                      <div
                        className="h-full rounded-full bg-[var(--primary)] transition-[width] duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <ProductionStepper
                      status={row.production_status}
                      onAdvance={(status) => askUpdate(row, status)}
                    />

                    <div className="flex items-center gap-2 border-t border-[var(--border-soft)] pt-3 text-[11px] text-[var(--text-soft)]">
                      <CalendarDays size={13} className="shrink-0" />
                      <span className="truncate">
                        Jadwal pengambilan: {formatDate(row.pickup_date, row.pickup_time)}
                      </span>
                    </div>
                  </div>
                </InteractiveCard>
              );
            })
          )}
        </section>

        <section aria-label="Detail timeline produksi" className="min-w-0">
          {!selected ? (
            <GlassCard className="grid min-h-64 place-items-center p-8 text-center">
              <div>
                <ClipboardList
                  size={26}
                  className="mx-auto mb-3 text-[var(--text-soft)]"
                />
                <p className="text-sm font-semibold text-[var(--fg)]">
                  Pilih pesanan untuk melihat detail
                </p>
                <p className="mt-1 text-xs text-[var(--text-soft)]">
                  Timeline setiap tahap akan ditampilkan di sini.
                </p>
              </div>
            </GlassCard>
          ) : (
            <GlassCard className="space-y-6 p-4 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-soft)]">
                    Detail produksi
                  </p>
                  <h2 className="mt-1 truncate text-xl font-bold text-[var(--fg)] sm:text-2xl">
                    {selected.order_number}
                  </h2>
                  <p className="mt-1 truncate text-sm text-[var(--text-soft)]">
                    {selected.product_name}
                  </p>
                </div>
                <StatusPill status={normalizeStatus(selected.production_status)} />
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                <InfoRow
                  icon={UserRound}
                  label="Customer"
                  value={selected.customer_name}
                />
                <InfoRow
                  icon={CalendarDays}
                  label="Jadwal pengambilan"
                  value={formatDate(selected.pickup_date, selected.pickup_time)}
                />
                <InfoRow
                  icon={PackageCheck}
                  label="Jumlah produk"
                  value={String(selected.quantity)}
                />
                <InfoRow
                  icon={ClipboardList}
                  label="PIC produksi"
                  value={selected.production_pic || "Belum ditentukan"}
                />
              </div>

              <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-3 sm:p-4">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-[var(--fg)]">
                      Perjalanan pesanan
                    </h3>
                    <p className="mt-1 text-[11px] text-[var(--text-soft)]">
                      Pembaruan status tercatat pada setiap tahap.
                    </p>
                  </div>
                  <span className="rounded-full bg-[var(--brand-primary-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--primary)]">
                    {getProgress(selected.production_status)}%
                  </span>
                </div>

                <div className="space-y-3">
                  {TIMELINE_STEPS.map((step, index) => {
                    const Icon = step.icon;
                    const currentIndex = STATUS_ORDER.indexOf(
                      normalizeStatus(selected.production_status),
                    );
                    const complete = index < currentIndex;
                    const current = index === currentIndex;
                    const field = STATUS_TIME_FIELD[step.key];
                    const timestamp = field ? selected[field] : undefined;

                    return (
                      <div
                        key={step.key}
                        className="flex items-center gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] p-3"
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            complete
                              ? "bg-[var(--success)] text-white"
                              : current
                                ? "bg-[var(--brand-primary-soft)] text-[var(--primary)]"
                                : "bg-[var(--surface-soft)] text-[var(--text-soft)]"
                          }`}
                        >
                          {complete ? <CheckCircle2 size={17} /> : <Icon size={17} />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-[var(--fg)]">
                            {step.label}
                          </p>
                          <p className="mt-0.5 text-[10px] text-[var(--text-soft)]">
                            {formatTimestamp(timestamp)}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-semibold ${
                            complete
                              ? "bg-[color-mix(in_srgb,var(--success)_12%,transparent)] text-[var(--success)]"
                              : current
                                ? "bg-[var(--brand-primary-soft)] text-[var(--primary)]"
                                : "bg-[var(--surface-soft)] text-[var(--text-soft)]"
                          }`}
                        >
                          {complete ? "Selesai" : current ? "Berjalan" : "Menunggu"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </GlassCard>
          )}
        </section>
      </div>

      <BaseModal
        open={confirmOpen}
        onClose={() => {
          if (!updating) setConfirmOpen(false);
        }}
        title="Konfirmasi perubahan status"
      >
        <div className="space-y-5 text-[var(--fg)]">
          <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
            <p className="text-xs text-[var(--text-soft)]">Nomor pesanan</p>
            <p className="mt-1 text-sm font-bold">{selectedRow?.order_number}</p>
            <p className="mt-3 text-xs text-[var(--text-soft)]">Status berikutnya</p>
            <p className="mt-1 text-sm font-bold capitalize text-[var(--primary)]">
              {TIMELINE_STEPS.find((step) => step.key === nextStatus)?.label || nextStatus}
            </p>
          </div>

          <p className="text-sm text-[var(--text-soft)]">
            Status produksi pesanan akan diperbarui dan dicatat pada timeline.
          </p>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              disabled={updating}
              className="h-10 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-4 text-xs font-semibold text-[var(--fg)] transition hover:bg-[var(--surface-soft)] disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => void confirmUpdate()}
              disabled={updating}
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