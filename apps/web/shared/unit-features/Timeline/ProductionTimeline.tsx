//==============================================================
// apps\web\shared\unit-features\Timeline\ProductionTimeline.tsx
//==============================================================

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
  UserRound,
} from "lucide-react";

import BaseModal from "@/components/modals/BaseModal";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ProductionTimelineSummary from "./components/ProductionTimelineSummary";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";
import SearchInput from "@/components/ui/forms/SearchInput";
import StatusPill from "@/components/ui/common/StatusPill";

import ProductionTimelineInfoRow from "./components/ProductionTimelineInfoRow";
import ProductionTimelineStepper, {
  getProductionProgress,
  normalizeProductionStatus,
} from "./components/ProductionTimelineStepper";
import { useProductionTimeline } from "./hooks/useProductionTimeline";
import type {
  ProductionStatus,
  ProductionTimelineProps,
  ProductionTimelineRow,
} from "./types/production-timeline.types";

const statusOrder: ProductionStatus[] = [
  "queue",
  "process",
  "qc",
  "packing",
  "done",
];

const statusLabels: Record<ProductionStatus, string> = {
  queue: "Antrean",
  process: "Produksi",
  qc: "Quality check",
  packing: "Pengemasan",
  done: "Selesai",
};

type ProductionTimeField =
  | "created_at"
  | "production_started_at"
  | "qc_checked_at"
  | "packed_at"
  | "production_finished_at";

const statusTimeField: Record<
  ProductionStatus,
  ProductionTimeField
> = {
  queue: "created_at",
  process: "production_started_at",
  qc: "qc_checked_at",
  packing: "packed_at",
  done: "production_finished_at",
};

function formatDate(date?: string, time?: string) {
  if (!date) return "Belum dijadwalkan";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Tanggal tidak valid";
  }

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

  if (Number.isNaN(date.getTime())) {
    return "Waktu tidak valid";
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default function ProductionTimeline(
  props: ProductionTimelineProps,
) {
  const {
    rows,
    loading,
    updating,
    error,
    setError,
    updateStatus,
  } = useProductionTimeline(props);

  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedRow, setSelectedRow] =
    useState<ProductionTimelineRow | null>(null);
  const [nextStatus, setNextStatus] =
    useState<ProductionStatus | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return rows;

    return rows.filter((row) =>
      `${row.order_number} ${row.customer_name} ${row.product_name}`
        .toLowerCase()
        .includes(query),
    );
  }, [rows, search]);

  useEffect(() => {
    if (!filtered.length) {
      setSelectedId("");
      return;
    }

    if (
      !filtered.some(
        (row) => row.order_item_id === selectedId,
      )
    ) {
      setSelectedId(filtered[0].order_item_id);
    }
  }, [filtered, selectedId]);

  const selected =
    filtered.find(
      (row) => row.order_item_id === selectedId,
    ) ?? null;

  const count = (status: ProductionStatus) =>
    rows.filter(
      (row) =>
        normalizeProductionStatus(row.production_status) ===
        status,
    ).length;

  function askUpdate(
    row: ProductionTimelineRow,
    status: ProductionStatus,
  ) {
    setSelectedRow(row);
    setNextStatus(status);
    setConfirmOpen(true);
    setError("");
  }

  async function confirmUpdate() {
    if (!selectedRow || !nextStatus || updating) return;

    const succeeded = await updateStatus(
      selectedRow,
      nextStatus,
    );

    if (succeeded) {
      setConfirmOpen(false);
      setSelectedRow(null);
      setNextStatus(null);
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
        icon={<Factory size={24} />}
        badge={props.mode === "TENANT" ? "TENANT" : "UNIT USAHA"}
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

      <ProductionTimelineSummary
        total={rows.length}
        queued={count("queue")}
        inProduction={count("process")}
        completed={count("done")}
      />

      <GlassCard className="p-3 sm:p-4">
        <SearchInput
          placeholder="Cari nomor order, customer, atau produk…"
          value={search}
          onChange={setSearch}
        />
      </GlassCard>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.35fr)] xl:gap-6">
        <section
          aria-label="Daftar pesanan produksi"
          className="space-y-3"
        >
          {filtered.length === 0 ? (
            <GlassCard className="p-8 text-center">
              <Search
                size={19}
                className="mx-auto mb-3 text-[var(--primary)]"
              />

              <p className="text-sm font-semibold text-[var(--fg)]">
                {rows.length
                  ? "Pesanan tidak ditemukan"
                  : "Belum ada pesanan produksi"}
              </p>

              <p className="mt-1 text-xs text-[var(--text-soft)]">
                {rows.length
                  ? "Coba kata kunci atau nomor order yang berbeda."
                  : "Pesanan produksi akan muncul di sini."}
              </p>
            </GlassCard>
          ) : (
            filtered.map((row) => {
              const active =
                selected?.order_item_id === row.order_item_id;
              const progress = getProductionProgress(
                row.production_status,
              );

              return (
                <InteractiveCard
                  key={row.order_item_id}
                  onClick={() =>
                    setSelectedId(row.order_item_id)
                  }
                  className={`cursor-pointer border p-4 transition ${
                    active
                      ? "border-[var(--primary)] ring-2 ring-[var(--brand-primary-soft)]"
                      : "border-[var(--border-soft)]"
                  }`}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-bold text-[var(--fg)] sm:text-base">
                            {row.order_number}
                          </p>
                          <span className="rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-2 py-0.5 text-[9px] font-semibold text-[var(--text-soft)]">
                            {row.source === "marketplace" ? "Marketplace" : row.source === "dashboard" ? "Penjualan toko" : "Sumber pesanan"}
                          </span>
                        </div>

                        <p className="mt-1 truncate text-xs text-[var(--text-soft)]">
                          {row.product_name}
                        </p>
                      </div>

                      <StatusPill
                        status={normalizeProductionStatus(
                          row.production_status,
                        )}
                      />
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

                    <ProductionTimelineStepper
                      status={row.production_status}
                      onAdvance={(status) =>
                        askUpdate(row, status)
                      }
                    />

                    <div className="flex items-center gap-2 border-t border-[var(--border-soft)] pt-3 text-[11px] text-[var(--text-soft)]">
                      <CalendarDays
                        size={13}
                        className="shrink-0"
                      />

                      <span className="truncate">
                        Jadwal pengambilan:{" "}
                        {formatDate(
                          row.pickup_date,
                          row.pickup_time,
                        )}
                      </span>
                    </div>
                  </div>
                </InteractiveCard>
              );
            })
          )}
        </section>

        <section
          aria-label="Detail timeline produksi"
          className="min-w-0"
        >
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
                    {selected.source === "marketplace"
                      ? "Produksi · Marketplace"
                      : selected.source === "dashboard"
                        ? "Produksi · Penjualan toko"
                        : "Detail produksi"}
                  </p>

                  <h2 className="mt-1 truncate text-xl font-bold text-[var(--fg)] sm:text-2xl">
                    {selected.order_number}
                  </h2>

                  <p className="mt-1 truncate text-sm text-[var(--text-soft)]">
                    {selected.product_name}
                  </p>
                </div>

                <StatusPill
                  status={normalizeProductionStatus(
                    selected.production_status,
                  )}
                />
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                <ProductionTimelineInfoRow
                  icon={UserRound}
                  label="Customer"
                  value={selected.customer_name}
                />

                <ProductionTimelineInfoRow
                  icon={CalendarDays}
                  label="Jadwal pengambilan"
                  value={formatDate(
                    selected.pickup_date,
                    selected.pickup_time,
                  )}
                />

                <ProductionTimelineInfoRow
                  icon={PackageCheck}
                  label="Jumlah produk"
                  value={String(selected.quantity)}
                />

                <ProductionTimelineInfoRow
                  icon={ClipboardList}
                  label="PIC produksi"
                  value={
                    selected.production_pic ||
                    "Belum ditentukan"
                  }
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
                    {getProductionProgress(
                      selected.production_status,
                    )}
                    %
                  </span>
                </div>

                <div className="space-y-3">
                  {statusOrder.map((status, index) => {
                    const currentIndex = statusOrder.indexOf(
                      normalizeProductionStatus(
                        selected.production_status,
                      ),
                    );
                    const complete = index < currentIndex;
                    const current = index === currentIndex;
                    const field = statusTimeField[status];

                    return (
                      <div
                        key={status}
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
                          {complete ? (
                            <CheckCircle2 size={17} />
                          ) : (
                            <Factory size={17} />
                          )}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-[var(--fg)]">
                            {statusLabels[status]}
                          </p>

                          <p className="mt-0.5 text-[10px] text-[var(--text-soft)]">
                            {formatTimestamp(selected[field])}
                          </p>
                        </div>

                        <span
                          className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-semibold ${
                            complete
                              ? "text-[var(--success)]"
                              : current
                                ? "bg-[var(--brand-primary-soft)] text-[var(--primary)]"
                                : "text-[var(--text-soft)]"
                          }`}
                        >
                          {complete
                            ? "Selesai"
                            : current
                              ? "Berjalan"
                              : "Menunggu"}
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
            <p className="text-xs text-[var(--text-soft)]">
              Nomor pesanan
            </p>

            <p className="mt-1 text-sm font-bold">
              {selectedRow?.order_number}
            </p>

            <p className="mt-3 text-xs text-[var(--text-soft)]">
              Status berikutnya
            </p>

            <p className="mt-1 text-sm font-bold text-[var(--primary)]">
              {nextStatus
                ? statusLabels[nextStatus]
                : "-"}
            </p>
          </div>

          <p className="text-sm text-[var(--text-soft)]">
            Status produksi pesanan akan diperbarui dan dicatat pada
            timeline.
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
