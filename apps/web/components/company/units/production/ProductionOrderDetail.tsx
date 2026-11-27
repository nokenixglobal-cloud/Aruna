//=======================================================================
// apps\web\components\company\units\production\ProductionOrderDetail.tsx
//=======================================================================

"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Box,
  Boxes,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Factory,
  FileText,
  Hash,
  Layers3,
  Package,
  Printer,
  ScanLine,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import ProductGallery from "@/components/public/product/ProductGallery";
import BaseModal from "@/components/modals/BaseModal";
import PageHeader from "@/components/ui/common/PageHeader";

type Props = {
  unitId: string;
  orderId: string;
};

type Material = {
  id?: string | number;
  name?: string;
  quantity?: number | string;
  unit_name?: string;
};

type Product = {
  name?: string;
  sku?: string;
  barcode?: string;
  image_url?: string;
  gallery?: string[];
  unit_name?: string;
  pricing_unit_name?: string;
  short_description?: string;
  description?: string;
  component_count?: number | string;
  materials?: Material[];
};

type ProductionStatus = "queue" | "process" | "qc" | "packing" | "done";

type ProductionDetail = {
  order_number?: string;
  product_name?: string;
  customer_name?: string;
  customer_phone?: string;
  production_pic?: string;
  production_pic_phone?: string;
  quantity?: number | string;
  pickup_date?: string;
  pickup_time?: string;
  notes?: string;
  production_status?: string;
  created_at?: string;
  production_started_at?: string;
  qc_checked_at?: string;
  packed_at?: string;
  production_finished_at?: string;
  product?: Product;
  meta_json?: Record<string, unknown> | null;
};

const STATUS_ORDER: ProductionStatus[] = ["queue", "process", "qc", "packing", "done"];

const TIMELINE_STEPS = [
  { key: "queue", label: "Antrean", icon: Clock3 },
  { key: "process", label: "Produksi", icon: Factory },
  { key: "qc", label: "Quality check", icon: ShieldCheck },
  { key: "packing", label: "Pengemasan", icon: Boxes },
  { key: "done", label: "Selesai", icon: CheckCircle2 },
] as const;

const STATUS_TIME_FIELD: Partial<Record<ProductionStatus, keyof ProductionDetail>> = {
  process: "production_started_at",
  qc: "qc_checked_at",
  packing: "packed_at",
  done: "production_finished_at",
};

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"
).replace(/\/$/, "");

function normalizeStatus(value?: string): ProductionStatus {
  const status = String(value || "queue").toLowerCase();
  if (status === "completed" || status === "complete" || status === "finished") return "done";
  if (status === "processing" || status === "in_production") return "process";
  if (status === "quality_control") return "qc";
  if (status === "in_packing") return "packing";
  return STATUS_ORDER.includes(status as ProductionStatus)
    ? (status as ProductionStatus)
    : "queue";
}

function getPickupDateTime(date?: string, time?: string) {
  if (!date) return null;
  const match = date.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const [, year, month, day] = match;
    const [hour = "00", minute = "00", second = "00"] = (time || "00:00").split(":");
    return new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second));
  }
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatDate(value?: string) {
  const date = getPickupDateTime(value);
  if (!date) return "Belum dijadwalkan";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function countdownText(
  pickupDate?: string,
  pickupTime?: string,
  status?: string,
  finishedAt?: string,
  now = Date.now(),
) {
  const deadline = getPickupDateTime(pickupDate, pickupTime);
  if (!deadline) return { text: "Belum dijadwalkan", late: false, completed: false };

  const completed = normalizeStatus(status) === "done";
  const finished = completed && finishedAt ? new Date(finishedAt).getTime() : now;
  const delta = deadline.getTime() - finished;
  const seconds = Math.floor(Math.abs(delta) / 1000);
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remaining = `${days} hari ${hours} jam ${minutes} menit`;

  if (completed) {
    return {
      text: delta >= 0 ? `Selesai lebih cepat · ${remaining}` : `Selesai terlambat · ${remaining}`,
      late: delta < 0,
      completed: true,
    };
  }

  return {
    text: delta >= 0 ? `Sisa ${remaining}` : `Terlambat ${remaining}`,
    late: delta < 0,
    completed: false,
  };
}

function num(value?: number | string) {
  const parsed = Number(value || 0);
  return Number.isFinite(parsed) ? parsed.toLocaleString("id-ID") : "0";
}

function getCurrentIndex(status: ProductionStatus) {
  return STATUS_ORDER.indexOf(status);
}

function timelinePercent(status: ProductionStatus) {
  return (getCurrentIndex(status) / (STATUS_ORDER.length - 1)) * 100;
}

function getStepTime(step: ProductionStatus, data: ProductionDetail) {
  const timeByStep: Record<ProductionStatus, string | undefined> = {
    queue: data.created_at,
    process: data.production_started_at,
    qc: data.qc_checked_at,
    packing: data.packed_at,
    done: data.production_finished_at,
  };
  const value = timeByStep[step];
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

function splitMaterial(value?: string) {
  const text = String(value || "").trim();
  const dash = text.match(/^(.*?)\s*-\s*(.+)$/);
  if (dash) {
    const left = dash[1].trim();
    const variant = dash[2].trim();
    return splitDuplicate(left, variant);
  }

  const words = text.split(/\s+/);
  for (let size = Math.floor(words.length / 2); size > 0; size -= 1) {
    const first = words.slice(0, size).join(" ");
    const second = words.slice(size, size * 2).join(" ");
    if (first && first.toLowerCase() === second.toLowerCase()) {
      return { material: first, variant: words.slice(size * 2).join(" ") || "—" };
    }
  }
  return { material: text || "Material", variant: "—" };
}

function splitDuplicate(value: string, variant: string) {
  const words = value.split(/\s+/);
  if (words.length % 2 === 0) {
    const half = words.length / 2;
    const first = words.slice(0, half).join(" ");
    const second = words.slice(half).join(" ");
    if (first.toLowerCase() === second.toLowerCase()) {
      return { material: first, variant: variant || "—" };
    }
  }
  return { material: value, variant: variant || "—" };
}

function renderSizeLabel(data: ProductionDetail) {
  const meta = data.meta_json || {};
  const width = Number(meta.width || 0);
  const height = Number(meta.height || 0);
  const depth = Number(meta.depth || 0);
  const area = Number(meta.area || 0);
  const volume = Number(meta.volume || 0);

  if (width && height && area) return `${width} × ${height} m · ${area} m²`;
  if (width && height && depth && volume) return `${width} × ${height} × ${depth} m · ${volume} m³`;
  if (width) return `${width} m`;
  return data.product?.unit_name || data.product?.pricing_unit_name || "Ukuran tidak dicantumkan";
}

export default function ProductionOrderDetail({ unitId, orderId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [tick, setTick] = useState(() => Date.now());
  const [data, setData] = useState<ProductionDetail | null>(null);
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<ProductionStatus | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setTick(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDetail() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(
          `${API_URL}/production/${encodeURIComponent(unitId)}/orders/${encodeURIComponent(orderId)}`,
          { credentials: "include", signal: controller.signal },
        );
        if (!response.ok) throw new Error("Gagal mengambil detail produksi.");
        const json = await response.json();
        const result = json?.data || null;
        if (!controller.signal.aborted) setData(result);
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") return;
        console.error("Gagal memuat detail produksi:", loadError);
        if (!controller.signal.aborted) {
          setData(null);
          setError("Detail pesanan belum dapat dimuat. Silakan coba kembali.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadDetail();
    return () => controller.abort();
  }, [unitId, orderId]);

  const product = useMemo(() => data?.product || {}, [data]);
  const currentStatus = normalizeStatus(data?.production_status);
  const currentIndex = getCurrentIndex(currentStatus);
  const fileBase = API_URL.replace(/\/api\/?$/, "");
  const deadlineState = countdownText(
    data?.pickup_date,
    data?.pickup_time,
    currentStatus,
    data?.production_finished_at,
    tick,
  );

  async function updateStatus(status: ProductionStatus) {
    if (!data || updating) return;
    const previous = data;
    const updatedAt = new Date().toISOString();
    const field = STATUS_TIME_FIELD[status];

    setUpdating(true);
    setError("");
    setData({
      ...data,
      production_status: status,
      ...(field ? { [field]: updatedAt } : {}),
    });

    try {
      const response = await fetch(
        `${API_URL}/production/${encodeURIComponent(orderId)}/status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        },
      );
      if (!response.ok) throw new Error("Gagal memperbarui status produksi.");
      setConfirmOpen(false);
      setSelectedStatus(null);
      router.refresh();
    } catch (updateError) {
      console.error("Gagal memperbarui status produksi:", updateError);
      setData(previous);
      setError("Status tidak berhasil disimpan. Silakan coba kembali.");
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] space-y-5 p-4 md:p-7">
        <div className="h-36 animate-pulse rounded-3xl border border-[var(--border-soft)] bg-[var(--card)]" />
        <div className="grid gap-5 xl:grid-cols-3">
          <div className="h-96 animate-pulse rounded-3xl border border-[var(--border-soft)] bg-[var(--card)] xl:col-span-2" />
          <div className="h-96 animate-pulse rounded-3xl border border-[var(--border-soft)] bg-[var(--card)]" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto grid min-h-[50vh] max-w-xl place-items-center p-6 text-center">
        <div className="rounded-3xl border border-[var(--border-soft)] bg-[var(--card)] p-8 shadow-sm">
          <Package className="mx-auto h-10 w-10 text-[var(--text-soft)]" />
          <h1 className="mt-4 text-lg font-bold text-[var(--fg)]">Detail pesanan tidak tersedia</h1>
          <p className="mt-2 text-sm text-[var(--text-soft)]">{error || "Pesanan mungkin sudah dihapus atau tidak dapat diakses."}</p>
          <button
            type="button"
            onClick={() => router.back()}
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)]"
          >
            <ArrowLeft size={16} /> Kembali
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-6 bg-[var(--surface-soft)] p-4 text-[var(--fg)] md:p-7 print:min-h-0 print:bg-white print:p-0">
      <PageHeader
        title={data.order_number || orderId}
        subtitle={data.customer_name || "Detail pesanan produksi"}
        icon={Factory}
        badge="DETAIL PRODUKSI"
        gradient
        backButton={(
          <Link
            href={`/dashboard/${encodeURIComponent(unitId)}/jasa-produksi/proses-produksi`}
            aria-label="Kembali ke daftar produksi"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--card)] text-[var(--fg)] shadow-sm transition hover:border-[var(--primary)] hover:bg-[var(--brand-primary-soft)] hover:text-[var(--primary)] print:hidden"
          >
            <ArrowLeft size={18} />
          </Link>
        )}
        actions={(
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)] shadow-sm transition hover:brightness-110 print:hidden"
          >
            <Printer size={16} /> Print / Simpan PDF
          </button>
        )}
      />

      {error && (
        <div role="alert" className="rounded-xl border border-[color-mix(in_srgb,var(--danger)_25%,transparent)] bg-[color-mix(in_srgb,var(--danger)_6%,var(--card))] px-4 py-3 text-sm text-[var(--danger)]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <CardShell title="Produk produksi" icon={<Package size={18} />}>
            <div className="grid gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
              <div className="overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-2">
                <ProductGallery
                  product={{ image_url: product.image_url, gallery: product.gallery || [] }}
                  fileBase={fileBase}
                />
              </div>

              <div className="space-y-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-[var(--fg)]">
                    {product.name || data.product_name || "Produk tanpa nama"}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-[var(--text-soft)]">
                    {renderSizeLabel(data)}
                  </p>
                </div>

                <p className="text-sm leading-6 text-[var(--text-soft)]">
                  {product.short_description || product.description || "Produk custom siap diproduksi."}
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Info icon={<Hash size={15} />} label="SKU" value={product.sku} />
                  <Info icon={<ScanLine size={15} />} label="Barcode" value={product.barcode} />
                  <Info
                    icon={<Box size={15} />}
                    label="Kuantitas pesanan"
                    value={`${num(data.quantity)} ${product.unit_name || product.pricing_unit_name || "unit"}`}
                  />
                  <Info icon={<Layers3 size={15} />} label="Komponen" value={product.component_count} />
                </div>
              </div>
            </div>
          </CardShell>

          <CardShell title="Material produksi" icon={<Boxes size={18} />}>
            {product.materials?.length ? (
              <div className="space-y-3">
                {product.materials.map((material, index) => {
                  const parsed = splitMaterial(material.name);
                  const orderQuantity = Number(data.quantity || 0);
                  const factor = Number(data.meta_json?.area || data.meta_json?.volume || 1);
                  const baseQuantity = Number(material.quantity || 0);
                  const perOrder = baseQuantity * factor;
                  const total = perOrder * orderQuantity;

                  return (
                    <div
                      key={material.id ?? `${material.name}-${index}`}
                      className="grid grid-cols-2 gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4 sm:grid-cols-[36px_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)] sm:items-center"
                    >
                      <span className="row-span-2 flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--brand-primary-soft)] text-xs font-bold text-[var(--primary)] sm:row-span-1">
                        {index + 1}
                      </span>
                      <div className="col-span-1 min-w-0 sm:col-span-1">
                        <p className="truncate text-sm font-semibold text-[var(--fg)]">{parsed.material}</p>
                        <p className="mt-0.5 truncate text-xs text-[var(--text-soft)]">{parsed.variant}</p>
                      </div>
                      <div className="text-right sm:text-left">
                        <p className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">Per pesanan</p>
                        <p className="mt-0.5 text-xs font-medium text-[var(--fg)]">{num(perOrder)} {material.unit_name || "unit"}</p>
                      </div>
                      <div className="col-span-2 rounded-xl bg-[var(--card)] px-3 py-2 text-right sm:col-span-1">
                        <p className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">Total kebutuhan</p>
                        <p className="mt-0.5 text-sm font-bold text-[var(--primary)]">{num(total)} {material.unit_name || "unit"}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyMessage>Informasi material belum tersedia.</EmptyMessage>
            )}
          </CardShell>

          <CardShell title="Timeline produksi" icon={<Clock3 size={18} />} className="print:hidden">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[var(--text-soft)]">
                Status saat ini <span className="ml-1 font-bold capitalize text-[var(--primary)]">{statusLabel(currentStatus)}</span>
              </p>
              <span className="rounded-full bg-[var(--brand-primary-soft)] px-3 py-1 text-xs font-bold text-[var(--primary)]">
                {Math.round(timelinePercent(currentStatus))}% selesai
              </span>
            </div>

            <div className="relative px-1">
              <div className="absolute left-3 right-3 top-4 h-1 rounded-full bg-[var(--surface-soft)] sm:left-5 sm:right-5" />
              <div
                className="absolute left-3 top-4 h-1 rounded-full bg-[var(--primary)] transition-[width] duration-500 sm:left-5"
                style={{ width: `calc(${timelinePercent(currentStatus)}% - ${currentIndex === STATUS_ORDER.length - 1 ? 0 : 8}px)` }}
              />
              <div className="relative grid grid-cols-5 gap-1 sm:gap-3">
                {TIMELINE_STEPS.map((step, index) => {
                  const Icon = step.icon;
                  const done = index < currentIndex;
                  const current = index === currentIndex;
                  const next = index === currentIndex + 1;

                  return (
                    <button
                      key={step.key}
                      type="button"
                      disabled={!next || updating}
                      onClick={() => {
                        setSelectedStatus(step.key);
                        setConfirmOpen(true);
                      }}
                      className={`flex min-w-0 flex-col items-center text-center ${next ? "cursor-pointer" : "cursor-default"} disabled:opacity-100`}
                    >
                      <span className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition sm:h-10 sm:w-10 ${done ? "border-[var(--success)] bg-[var(--success)] text-white" : current ? "border-[var(--primary)] bg-[var(--card)] text-[var(--primary)] ring-4 ring-[var(--brand-primary-soft)]" : next ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)] hover:scale-105" : "border-[var(--border-soft)] bg-[var(--card)] text-[var(--text-soft)]"}`}>
                        {done ? <CheckCircle2 size={17} /> : <Icon size={16} />}
                      </span>
                      <span className={`mt-2 truncate text-[9px] font-semibold sm:text-xs ${current || done ? "text-[var(--fg)]" : "text-[var(--text-soft)]"}`}>
                        {step.label}
                      </span>
                      <span className="mt-1 hidden text-[9px] text-[var(--text-soft)] sm:block">
                        {getStepTime(step.key, data)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </CardShell>
        </div>

        <aside className="space-y-6 xl:col-span-4">
          <CardShell title="Informasi pelanggan" icon={<UserRound size={18} />}>
            <div className="space-y-4">
              <Mini label="Nama pelanggan" value={data.customer_name} />
              <Mini label="Nomor telepon" value={data.customer_phone} />
              <div className="border-t border-[var(--border-soft)]" />
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
                <Factory size={14} className="text-[var(--primary)]" /> PIC produksi
              </p>
              <Mini label="Nama PIC" value={data.production_pic} />
              <Mini label="Nomor telepon PIC" value={data.production_pic_phone} />
            </div>
          </CardShell>

          <CardShell title="Batas pengambilan" icon={<CalendarDays size={18} />}>
            <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
              <p className="text-xl font-bold tracking-tight text-[var(--fg)]">{formatDate(data.pickup_date)}</p>
              <p className="mt-1 text-sm font-medium text-[var(--text-soft)]">Pukul {data.pickup_time || "—"}</p>
              <p className={`mt-4 rounded-xl px-3 py-2 text-xs font-bold ${deadlineState.completed ? "bg-[var(--brand-primary-soft)] text-[var(--primary)]" : deadlineState.late ? "bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] text-[var(--danger)]" : "bg-[color-mix(in_srgb,var(--success)_10%,transparent)] text-[var(--success)]"}`}>
                {deadlineState.text}
              </p>
            </div>
          </CardShell>

          <CardShell title="Catatan pesanan" icon={<FileText size={18} />}>
            <p className="whitespace-pre-line text-sm leading-6 text-[var(--text-soft)]">
              {data.notes || "Tidak ada catatan tambahan."}
            </p>
          </CardShell>

          <CardShell title="Status produksi" icon={<ShieldCheck size={18} />}>
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-primary-soft)] px-3.5 py-2 text-sm font-bold capitalize text-[var(--primary)]">
              <span className="h-2 w-2 rounded-full bg-[var(--primary)]" />
              {statusLabel(currentStatus)}
            </div>
          </CardShell>
        </aside>
      </div>

      <BaseModal
        open={confirmOpen}
        onClose={() => {
          if (!updating) setConfirmOpen(false);
        }}
        title="Konfirmasi perubahan status"
      >
        <div className="space-y-5 text-[var(--fg)]">
          <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4 text-sm leading-6">
            Status produksi pesanan akan diubah menjadi{" "}
            <span className="font-bold capitalize text-[var(--primary)]">{selectedStatus ? statusLabel(selectedStatus) : "—"}</span>.
          </div>
          {selectedStatus === "done" && (
            <p className="rounded-xl border border-[color-mix(in_srgb,var(--warning)_25%,transparent)] bg-[color-mix(in_srgb,var(--warning)_8%,var(--card))] p-3 text-xs leading-5 text-[var(--warning)]">
              Pastikan seluruh proses produksi dan pemeriksaan kualitas sudah selesai.
            </p>
          )}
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
              disabled={updating || !selectedStatus}
              onClick={() => selectedStatus && void updateStatus(selectedStatus)}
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

function statusLabel(status: ProductionStatus) {
  const labels: Record<ProductionStatus, string> = {
    queue: "Antrean",
    process: "Produksi",
    qc: "Quality check",
    packing: "Pengemasan",
    done: "Selesai",
  };
  return labels[status];
}

function CardShell({
  title,
  icon,
  children,
  className = "",
}: {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`overflow-hidden rounded-3xl border border-[var(--border-soft)] bg-[var(--card)] shadow-sm transition-shadow hover:shadow-lg ${className}`}>
      <div className="flex items-center gap-3 border-b border-[var(--border-soft)] px-5 py-4 sm:px-6">
        {icon && (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]">
            {icon}
          </span>
        )}
        <h2 className="text-sm font-bold text-[var(--fg)] sm:text-base">{title}</h2>
      </div>
      <div className="p-4 sm:p-6">{children}</div>
    </section>
  );
}

function Mini({ label, value }: { label: string; value?: ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-[var(--fg)]">{value || "—"}</p>
    </div>
  );
}

function Info({
  label,
  value,
  icon,
}: {
  label: string;
  value?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-3.5">
      <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">
        {icon && <span className="text-[var(--primary)]">{icon}</span>}
        {label}
      </p>
      <p className="mt-2 break-words text-sm font-bold text-[var(--fg)]">{value || "—"}</p>
    </div>
  );
}

function EmptyMessage({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--border-soft)] bg-[var(--surface-soft)] p-8 text-center text-sm text-[var(--text-soft)]">
      {children}
    </div>
  );
}