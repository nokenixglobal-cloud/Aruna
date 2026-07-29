//================================================================================
// D:\aruna\apps\web\components\company\units\production\ProductionOrderDetail.tsx
//================================================================================
"use client";

import {
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Printer,
  User,
  Package,
  Clock3,
  ShieldCheck,
  Layers3,
  ScanLine,
  Hash,
  Box,
  FileText,
  CheckCircle2,
  Boxes,
  Factory,
} from "lucide-react";

import ProductGallery from "@/components/public/product/ProductGallery";
import BaseModal from "@/components/modals/BaseModal";

/* =========================================================
   TYPES
========================================================= */

type Props = {
  unitId: string;
  orderId: string;
};

type MaterialType = {
  id?: string | number;
  name?: string;
  quantity?: number;
  unit_name?: string;
};

type ProductType = {
  name?: string;
  sku?: string;
  barcode?: string;
  image_url?: string;
  gallery?: string[];
  unit_name?: string;
  pricing_unit_name?: string;
  short_description?: string;
  description?: string;
  component_count?: number;
  materials?: MaterialType[];
};

type ProductionStatus =
  | "queue"
  | "process"
  | "qc"
  | "packing"
  | "done";

type ProductionDetail = {
  order_number?: string;
  product_name?: string;
  customer_name?: string;
  customer_phone?: string;
  production_pic?: string;
  production_pic_phone?: string;
  quantity?: number;
  pickup_date?: string;
  pickup_time?: string;
  notes?: string;
  production_status?: ProductionStatus;
  created_at?: string;
  production_started_at?: string;
  qc_checked_at?: string;
  packed_at?: string;
  production_finished_at?: string;
  product?: ProductType;
  meta_json?: any;
};

/* =========================================================
   CONST
========================================================= */

const STATUS_ORDER: ProductionStatus[] = [
  "queue",
  "process",
  "qc",
  "packing",
  "done",
];

const timelineSteps = [
  {
    key: "queue" as ProductionStatus,
    label: "Queue",
    icon: Clock3,
  },
  {
    key: "process" as ProductionStatus,
    label: "Process",
    icon: Factory,
  },
  {
    key: "qc" as ProductionStatus,
    label: "QC",
    icon: ShieldCheck,
  },
  {
    key: "packing" as ProductionStatus,
    label: "Packing",
    icon: Boxes,
  },
  {
    key: "done" as ProductionStatus,
    label: "Done",
    icon: CheckCircle2,
  },
];

/* =========================================================
   PAGE
========================================================= */

export default function ProductionOrderDetail({
  unitId,
  orderId,
}: Props) {
  const router = useRouter();

  const [loading, setLoading] =
    useState(true);

  const [updating, setUpdating] =
    useState(false);

  const [tick, setTick] =
    useState(Date.now());

  const [data, setData] =
    useState<ProductionDetail | null>(
      null
    );

  const [confirmOpen, setConfirmOpen] =
    useState(false);

  const [selectedStatus, setSelectedStatus] =
    useState<ProductionStatus | null>(
      null
    );

  /* ===================== LIVE COUNTDOWN ===================== */

  useEffect(() => {
    const timer = setInterval(() => {
      setTick(Date.now());
    }, 1000);

    return () =>
      clearInterval(timer);
  }, []);

  /* ===================== FETCH DATA ===================== */

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        setLoading(true);

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/production/${unitId}/orders/${orderId}`,
          {
            credentials: "include",
          }
        );

        if (!res.ok) {
          throw new Error(
            "Gagal mengambil data"
          );
        }

        const json =
          await res.json();

        if (mounted) {
          setData(
            json?.data || null
          );
        }
      } catch (error) {
        console.error(error);

        if (mounted) {
          setData(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, [unitId, orderId]);

  /* ===================== MEMO ===================== */

  const product =
    useMemo<ProductType>(() => {
      return data?.product || {};
    }, [data]);

  /* ===================== ACTION ===================== */
  async function updateStatus(
    status: ProductionStatus
  ) {
    if (!data) return;

    const prev = data;

    const timeNow =
      new Date().toISOString();

    const patchTime = {
      process:
        "production_started_at",
      qc: "qc_checked_at",
      packing: "packed_at",
      done:
        "production_finished_at",
    } as const;

    const field =
      patchTime[
        status as keyof typeof patchTime
      ];

    setUpdating(true);

    // Optimistic update
    setData({
      ...data,
      production_status: status,
      ...(field
        ? { [field]: timeNow }
        : {}),
    });

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/production/${orderId}/status`,
        {
          method: "PATCH",
          credentials:
            "include",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            status,
          }),
        }
      );

      if (!res.ok) {
        throw new Error(
          "Gagal update status"
        );
      }

      router.refresh();
    } catch (error) {
      console.error(error);

      // rollback
      setData(prev);
    } finally {
      setUpdating(false);
    }
  }

  function askUpdateStatus(
    status: ProductionStatus
  ) {
    setSelectedStatus(status);
    setConfirmOpen(true);
  }

  async function confirmUpdateStatus() {
    if (!selectedStatus) return;

    await updateStatus(selectedStatus);

    setConfirmOpen(false);
    setSelectedStatus(null);
  }

  function handlePrint() {
    window.print();
  }

  /* ===================== STATE ===================== */

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 p-10">
        <div className="animate-pulse space-y-4">
          <div className="h-10 w-72 bg-slate-200 rounded-2xl" />
          <div className="h-40 bg-white rounded-3xl" />
          <div className="h-72 bg-white rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-10 text-center text-slate-500">
        Data tidak ditemukan.
      </div>
    );
  }

  const currentStatus =
    data.production_status ||
    "queue";

  const currentIndex =
    getCurrentIndex(
      currentStatus
    );

  /* ===================== UI ===================== */

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 p-4 md:p-7 space-y-6 print:bg-white print:p-0">
      {/* HEADER */}
      <div className="bg-white rounded-[28px] border border-slate-200 shadow-sm p-5 md:p-6 flex flex-col xl:flex-row gap-5 xl:items-center xl:justify-between">
        <div className="flex items-center gap-4">
          <Link
            href={`/dashboard/${unitId}/jasa-produksi/proses-produksi`}
            className="h-12 w-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center"
          >
            <ArrowLeft size={18} />
          </Link>

          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-slate-400 font-semibold">
              Production Detail
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
              {data.order_number ||
                orderId}
            </h1>

            <div className="text-sm text-slate-500 mt-1">
              {data.customer_name ||
                "-"}
            </div>
          </div>
        </div>

        <button
          onClick={handlePrint}
          className="h-12 px-5 rounded-2xl bg-slate-900 text-white font-semibold flex items-center gap-2 print:hidden"
        >
          <Printer size={16} />
          Print PDF
        </button>
      </div>

      {/* BODY */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* LEFT */}
        <div className="xl:col-span-8 space-y-6">
          {/* PRODUCT */}
          <CardShell title="Produk Produksi" icon={<Package size={18} />}>
            <div className="grid md:grid-cols-[220px_1fr] gap-6">
              <ProductGallery
                product={{
                  image_url:
                    product.image_url,
                  gallery:
                    product.gallery ||
                    [],
                }}
                fileBase={
                  process.env.NEXT_PUBLIC_API_URL?.replace(
                    "/api",
                    ""
                  ) || ""
                }
              />

              <div className="space-y-4">
                <div className="space-y-1">
                  <div className="text-2xl font-bold text-slate-900">
                    {product.name ||
                      data.product_name ||
                      "-"}
                  </div>

                  <div className="text-sm font-normal text-slate-500">
                    {renderSizeLabel(data)}
                  </div>
                </div>

                <div className="text-sm text-slate-500 leading-6">
                  {product.short_description ||
                    product.description ||
                    "Produk custom siap diproduksi."}
                </div>

                <div className="grid md:grid-cols-2 gap-3">
                  <Info
                    icon={<Hash size={15} />}
                    label="SKU"
                    value={product.sku}
                  />

                  <Info
                    icon={<ScanLine size={15} />}
                    label="Barcode"
                    value={
                      product.barcode
                    }
                  />

                  <Info
                    icon={<Box size={15} />}
                    label="Qty Order"
                    value={`${num(data.quantity)} ${
                      product.unit_name ||
                      product.pricing_unit_name ||
                      "Unit"
                    }`}
                  />

                  <Info
                    icon={
                      <Layers3 size={15} />
                    }
                    label="Komponen"
                    value={
                      product.component_count
                    }
                  />
                </div>
              </div>
            </div>
          </CardShell>

          {/* MATERIAL */}
          <CardShell title="Material Produksi">
            <div className="divide-y divide-slate-100">
              {product.materials?.length ? (
                product.materials.map((m, i) => {
                  const parsed = splitMaterial(m.name);
                  const qtyOrder = Number(data.quantity || 0);
                  const kalkulasi = Number(data.meta_json?.area || data.meta_json?.volume || 1);
                  const baseQty = Number(m.quantity || 0);
                  const volumeQty = baseQty * kalkulasi;
                  const totalQty = volumeQty * qtyOrder;

                  return (
                    <div
                      key={m.id || i}
                      className="px-6 py-5 grid grid-cols-12 gap-3 text-sm items-center"
                    >
                      <div className="col-span-1 text-slate-400 font-bold">
                        {i + 1}.
                      </div>

                      <div className="col-span-4 font-semibold">
                        {parsed.material}
                      </div>

                      <div className="col-span-2">
                        {parsed.variant}
                      </div>

                      <div className="col-span-2">
                        {num(volumeQty)} {m.unit_name}
                      </div>

                      <div className="col-span-1 text-center font-bold">
                        {qtyOrder} {product.unit_name || "Unit"}
                      </div>

                      <div className="col-span-2 text-right font-bold text-emerald-600">
                        {num(totalQty)} {m.unit_name}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-6 text-slate-400">
                  Tidak ada material.
                </div>
              )}
            </div>
          </CardShell>

          {/* TIMELINE */}
          <CardShell
            title="Timeline Produksi"
            className="print:hidden"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="text-sm text-slate-500">
                Status:
                <span className="ml-2 font-bold text-emerald-600 capitalize">
                  {currentStatus}
                </span>
              </div>
            </div>
              <div className="relative">
                <div className="absolute top-3 left-0 right-0 h-[3px] bg-slate-200 rounded-full" />

                <div
                  className="absolute top-3 left-0 h-[3px] bg-emerald-500 rounded-full transition-all duration-500"
                  style={{
                    width: `calc(${timelinePercent(currentStatus)}% + ${
                      currentIndex === 0 ? 0 : 12
                    }px)`,
                  }}
                />

                <div className="relative grid grid-cols-5 gap-3">
                {timelineSteps.map((step, i) => {
                  const isDone = i < currentIndex;
                  const isActive = i === currentIndex;
                  const isNext = i === currentIndex + 1;

                  return (
                      <button
                        key={step.key}
                        disabled={!isNext || updating}
                        onClick={() =>
                          askUpdateStatus(step.key)
                        }
                        className="flex flex-col items-center text-center disabled:cursor-not-allowed"
                      >
                      <div
                        className={`h-6 w-6 rounded-full flex items-center justify-center ${
                          isDone
                            ? "bg-emerald-500 text-white"
                            : isActive
                            ? "bg-white border-2 border-emerald-500 text-emerald-600 scale-110"
                            : isNext
                            ? "bg-slate-900 text-white"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 size={18} />
                        ) : (
                          <step.icon size={18} />
                        )}
                      </div>

                      <div className="mt-3 text-sm font-semibold">
                        {step.label}
                      </div>

                      <div className="mt-1 text-[11px] text-slate-400">
                        {getStepTime(step.key, data)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </CardShell>
        </div>

        {/* RIGHT */}
        <div className="xl:col-span-4 space-y-6">
          <CardShell
            title="Customer"
            icon={<User size={18} />}
          >
            <div className="space-y-5">
              {/* CUSTOMER */}
              <div className="space-y-3">
                <Mini
                  label="Nama"
                  value={data.customer_name}
                />

                <Mini
                  label="No. HP Customer"
                  value={data.customer_phone}
                />
              </div>

              {/* LINE */}
              <div className="border-t border-slate-200" />

              {/* PIC PRODUKSI */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 font-bold text-slate-800">
                  <User size={18} />
                  PIC Produksi
                </div>

                <Mini
                  label="PIC"
                  value={data.production_pic}
                />

                <Mini
                  label="No. HP PIC"
                  value={
                    data.production_pic_phone
                  }
                />
              </div>
            </div>
          </CardShell>

          <CardShell
            title="Deadline"
            icon={<Clock3 size={18} />}
          >
            <div className="text-2xl font-bold">
              {formatDate(data.pickup_date)} || {data.pickup_time}
            </div>

            <div
              key={tick}
              className={`font-normal  ${
                data.production_status === "done"
                  ? "text-slate-400"
                  : isLate(
                      getPickupDateTime(
                        data.pickup_date,
                        data.pickup_time
                      )?.toISOString()
                    )
                  ? "text-red-600"
                  : "text-emerald-600"
              }`}
            >
              {renderCountdown(
                data.pickup_date,
                data.pickup_time,
                data.production_status,
                data.production_finished_at
              )}
            </div>
          </CardShell>

          <CardShell
            title="Catatan"
            icon={<FileText size={18} />}
          >
            <div className="text-sm whitespace-pre-line leading-6">
              {data.notes ||
                "Tidak ada catatan tambahan."}
            </div>
          </CardShell>

          <CardShell
            title="Status"
            icon={
              <ShieldCheck size={18} />
            }
          >
            <div className="inline-flex px-4 py-2 rounded-full bg-emerald-100 text-emerald-700 font-bold capitalize">
              {currentStatus}
            </div>
          </CardShell>
        </div>
      </div>
      <BaseModal
        open={confirmOpen}
        onClose={() =>
          setConfirmOpen(false)
        }
        title="Konfirmasi Update Status"
      >
        <div className="space-y-5">
          <div className="text-sm text-slate-600 leading-6">
            Yakin ingin mengubah status
            produksi menjadi{" "}
            <span className="font-bold text-emerald-600 capitalize">
              {selectedStatus}
            </span>
            ?
          </div>

          {selectedStatus === "done" && (
            <div className="text-xs text-red-500">
              Pastikan produksi benar-benar
              selesai sebelum lanjut.
            </div>
          )}

          <div className="flex justify-end gap-3">
            <button
              onClick={() =>
                setConfirmOpen(false)
              }
              className="px-4 h-10 rounded-xl border border-slate-300"
            >
              Batal
            </button>

            <button
              onClick={
                confirmUpdateStatus
              }
              disabled={updating}
              className="px-4 h-10 rounded-xl bg-slate-900 text-white"
            >
              {updating
                ? "Memproses..."
                : "Ya, Update"}
            </button>
          </div>
        </div>
      </BaseModal>      
    </div>
  );
}

/* =========================================================
   COMPONENTS
========================================================= */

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
    <div
      className={`bg-white rounded-[28px] border border-slate-200 shadow-sm p-6 ${className}`}
    >
      <div className="flex items-center gap-2 font-bold mb-4">
        {icon}
        {title}
      </div>

      {children}
    </div>
  );
}

function Mini({
  label,
  value,
}: {
  label: string;
  value?: ReactNode;
}) {
  return (
    <div>
      <div className="text-sm text-slate-400">
        {label}
      </div>

      <div className="font-semibold">
        {value || "-"}
      </div>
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
    <div className="rounded-2xl border border-slate-200 p-3">
      <div className="text-xs text-slate-400 flex items-center gap-2">
        {icon}
        {label}
      </div>

      <div className="font-bold mt-1">
        {value || "-"}
      </div>
    </div>
  );
}

/* =========================================================
   HELPERS
========================================================= */

function num(
  v?: number | string
) {
  return Number(
    v || 0
  ).toLocaleString(
    "id-ID"
  );
}

function formatDate(
  v?: string
) {
  if (!v) return "-";

  return new Date(
    v
  ).toLocaleDateString(
    "id-ID",
    {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }
  );
}

function renderCountdown(
  pickupDate?: string,
  pickupTime?: string,
  status?: string,
  finishedAt?: string
) {
  if (!pickupDate) return "-";

  const deadline = getPickupDateTime(
    pickupDate,
    pickupTime
  );

  if (!deadline) return "-";

  /* jika done = pakai waktu finish, bukan Date.now() */
  const baseTime =
    status === "done" && finishedAt
      ? new Date(finishedAt).getTime()
      : Date.now();

  const diff =
    deadline.getTime() - baseTime;

  const abs = Math.abs(diff);

  const day = Math.floor(
    abs / 86400000
  );

  const hr = Math.floor(
    (abs % 86400000) / 3600000
  );

  const mn = Math.floor(
    (abs % 3600000) / 60000
  );

  const sc = Math.floor(
    (abs % 60000) / 1000
  );

  /* kalau selesai */
  if (status === "done") {
    return `${
      diff >= 0
        ? "Selesai Lebih Cepat"
        : "Selesai Terlambat"
    } || ${day} Hari : ${hr} Jam : ${mn} Menit : ${sc} Detik`;
  }

  /* kalau belum selesai */
  return `${
    diff >= 0 ? "Sisa" : "Terlambat"
  } || ${day} Hari : ${hr} Jam : ${mn} Menit : ${sc} Detik`;
}

function isLate(
  v?: string
) {
  if (!v) return false;

  return (
    Date.now() >
    new Date(v).getTime()
  );
}

function getPickupDateTime(
  date?: string,
  time?: string
) {
  if (!date) return null;

  const base = new Date(date);

  const [hh, mm] = String(
    time || "00:00"
  )
    .split(":")
    .map(Number);

  base.setHours(hh || 0);
  base.setMinutes(mm || 0);
  base.setSeconds(0);
  base.setMilliseconds(0);

  return base;
}

function splitMaterial(v?: string) {
  const text = String(v || "").trim();

  const dashMatch = text.match(
    /^(.*?)\s*-\s*(.+)$/i
  );

  if (dashMatch) {
    const left = dashMatch[1].trim();
    const variant = dashMatch[2].trim();

    return splitDuplicate(
      left,
      variant
    );
  }

  const words = text.split(/\s+/);

  for (let i = 1; i < words.length; i++) {
    const first = words
      .slice(0, i)
      .join(" ");

    const second = words
      .slice(i, i + i)
      .join(" ");

    const rest = words
      .slice(i + i)
      .join(" ");

    if (
      first &&
      second &&
      first.toLowerCase() ===
        second.toLowerCase()
    ) {
      return {
        material: first,
        variant: rest || "-",
      };
    }
  }

  return {
    material: text,
    variant: "-",
  };
}

function splitDuplicate(
  text: string,
  variant: string
) {
  const words = text.split(/\s+/);

  if (words.length % 2 === 0) {
    const half = words.length / 2;

    const first = words
      .slice(0, half)
      .join(" ");

    const second = words
      .slice(half)
      .join(" ");

    if (
      first.toLowerCase() ===
      second.toLowerCase()
    ) {
      return {
        material: first,
        variant: normalizeVariant(
          variant
        ),
      };
    }
  }

  return {
    material: text,
    variant: normalizeVariant(
      variant
    ),
  };
}

function normalizeVariant(
  v?: string
) {
  return String(v || "-").trim();
}

function getCurrentIndex(
  current?: string
) {
  const i =
    STATUS_ORDER.indexOf(
      (current ||
        "queue") as ProductionStatus
    );

  return i < 0 ? 0 : i;
}

function timelinePercent(
  current?: string
) {
  const i =
    getCurrentIndex(
      current
    );

  return (
    (i /
      (STATUS_ORDER.length -
        1)) *
    100
  );
}

function getStepTime(
  step: ProductionStatus,
  data: ProductionDetail
) {
  const map = {
    queue:
      data.created_at,
    process:
      data.production_started_at,
    qc: data.qc_checked_at,
    packing:
      data.packed_at,
    done:
      data.production_finished_at,
  };

  const value =
    map[step];

  if (!value) return "-";

  return new Date(
    value
  ).toLocaleString(
    "id-ID",
    {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }
  );
}

function renderSizeLabel(
  data?: ProductionDetail | null
) {
  const meta = data?.meta_json || {};

  const w = Number(meta.width || 0);
  const h = Number(meta.height || 0);
  const d = Number(meta.depth || 0);
  const area = Number(meta.area || 0);
  const volume = Number(meta.volume || 0);

  if (w && h && area) {
    return `${w} x ${h} M = ${area} M2`;
  }

  if (w && h && d && volume) {
    return `${w} x ${h} x ${d} M = ${volume} M3`;
  }

  if (w) {
    return `${w} M`;
  }

  return (
    data?.product?.unit_name ||
    data?.product?.pricing_unit_name ||
    "-"
  );
}