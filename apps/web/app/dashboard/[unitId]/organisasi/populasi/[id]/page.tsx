//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\populasi\[id]\page.tsx
//=================================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Package,
  Warehouse,
  Truck,
  Wallet,
  Scale,
  CalendarDays,
  Activity,
  HeartPulse,
  Image as ImageIcon,
  FileText,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import ProductGallery from "@/components/public/product/ProductGallery";

export default function PopulationDetailPage() {
  const router = useRouter();
  const params = useParams();

  const unitId = params?.unitId as string;
  const id = params?.id as string;

  const API = process.env.NEXT_PUBLIC_API_URL;
  const FILE = process.env.NEXT_PUBLIC_FILE_URL;

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  const money = (n: any) =>
    Number(n || 0).toLocaleString("id-ID", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const num = (n: any) =>
    Number(n || 0).toLocaleString("id-ID", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });

  const date = (v: any) => {
    if (!v) return "-";
    const d = new Date(v);
    return d.toLocaleDateString("id-ID");
  };

  const fileUrl = (url?: string) => {
    if (!url) return "";
    const clean = String(url).trim();
    if (clean.startsWith("http")) return clean;
    return `${FILE}${clean}`;
  };

  async function loadData() {
    try {
      setLoading(true);
      const res = await fetch(
        `${API}/units/${unitId}/population/${id}`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );
      if (!res.ok) return;
      const json = await res.json();
      setData(json?.data || null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (unitId && id) loadData();
  }, [unitId, id]);

  const totalCost = useMemo(() => {
    if (!data) return 0;
    return (
      Number(data.purchase_total || 0) +
      Number(data.transport_total || 0) +
      Number(data.total_cost || 0)
    );
  }, [data]);

  const costPerUnit = useMemo(() => {
    if (!data) return 0;
    const qty = Number(data.current_qty || 0);
    if (!qty) return 0;
    return totalCost / qty;
  }, [data, totalCost]);

  const totalWeight = useMemo(() => {
    if (!data) return 0;
    return (
      Number(data.current_qty || 0) *
      Number(data.avg_weight_kg || 0)
    );
  }, [data]);

  const availableSlot = useMemo(() => {
    if (!data) return 0;

    return (
      Number(data.warehouse_capacity || 0) -
      Number(data.current_qty || 0)
    );
  }, [data]);

  if (loading) {
    return (
      <div className="p-6">
        <GlassCard className="p-8 text-center">
          Loading...
        </GlassCard>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-6">
        <GlassCard className="p-8 text-center">
          Data tidak ditemukan
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="px-2 pb-24 space-y-6">
      {/* HEADER */}
      <PageHeader
        title="Detail Batch Populasi"
        subtitle={`${data.batch_code || "-"} • ${data.batch_name || "-"}`}
        icon={<Package size={24} />}
        gradient
        className="mt-3"
        actions={
          <div className="flex gap-2 flex-wrap">
            <ActionButton
              variant="outline"
              icon={ArrowLeft}
              onClick={() => router.back()}
            >
              Kembali
            </ActionButton>
          </div>
        }
      />

      {/* SUMMARY */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <SummaryCard
          icon={Package}
          label="Qty Awal"
          value={`${num(data.start_qty)} ${
            data.product_unit_symbol || ""
          }`}
        />

        <SummaryCard
          icon={Activity}
          label="Qty Saat Ini"
          value={`${num(data.current_qty)} ${
            data.product_unit_symbol || ""
          }`}
        />

        <SummaryCard
          icon={HeartPulse}
          label="Survival Rate"
          value={`${num(data.survival_rate)} %`}
        />

        <SummaryCard
          icon={Scale}
          label="Bobot Total"
          value={`${num(totalWeight)} Kg`}
        />

        <SummaryCard
          icon={Wallet}
          label="Total Modal"
          value={`Rp ${money(totalCost)}`}
        />

        <SummaryCard
          icon={Wallet}
          label="Modal / Unit"
          value={`Rp ${money(costPerUnit)}`}
        />

        <SummaryCard
          icon={CalendarDays}
          label="Tanggal Masuk"
          value={date(data.entry_date)}
        />

        <SummaryCard
          icon={Truck}
          label="Supplier"
          value={data.supplier_name || "-"}
        />
      </div>
      
      {/* HERO TOP */}
      <div className="grid grid-cols-1 xl:grid-cols-8 gap-6">
        {/* LEFT : MEDIA */}
        <GlassCard className="p-5 xl:col-span-5 space-y-4 min-h-[340px] md:min-h-[380px] xl:min-h-[430px]">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">
              Media Batch
            </h3>

            <StatusPill
              label={data.status || "ACTIVE"}
              color={
                data.status === "ACTIVE"
                  ? "green"
                  : data.status === "DRAFT"
                  ? "yellow"
                  : "gray"
              }
            />
          </div>

          <ProductGallery
            product={{
              image_url: data.image_url,
              video_url: data.video_url,
              gallery: data.gallery || [],
            }}
            fileBase={FILE || ""}
          />
        </GlassCard>

        {/* RIGHT : INFO CEPAT */}
        <GlassCard className="p-5 xl:col-span-3 space-y-4">
          <h3 className="font-semibold flex items-center gap-2">
            <Package size={16} />
            Ringkasan Batch
          </h3>
          <Row
            label="Kode Batch"
            value={data.batch_code}
          />

          <Row
            label="Qty Saat Ini"
            value={`${num(data.current_qty)} ${data.product_unit_symbol || ""}`}
          />

          <Row
            label="Survival"
            value={`${num(data.survival_rate)} %`}
          />

          <Row
            label="Bobot Total"
            value={`${num(totalWeight)} Kg`}
          />

          <Row
            label="Tanggal Masuk"
            value={date(data.entry_date)}
          />

          <h3 className="font-semibold pt-5 mt-2 border-t flex items-center gap-2">
            <Wallet size={16} />
            Informasi Keuangan
          </h3>

          <Row
            label="Pembelian"
            value={`Rp ${money(
              data.purchase_total
            )}`}
          />
          <Row
            label="Transportasi"
            value={`Rp ${money(
              data.transport_total
            )}`}
          />
          <Row
            label="Biaya Tambahan"
            value={`Rp ${money(
              data.total_cost
            )}`}
          />
          <Row
            label="Total Modal"
            value={`Rp ${money(
              totalCost
            )}`}
          />

          <h3 className="font-semibold pt-5 mt-2 border-t flex items-center gap-2">
            <Activity size={16} />
            Analisa Pintar
          </h3>

          <Row
            label="Survival"
            value={`${num(
              data.survival_rate
            )}%`}
          />
          <Row
            label="Cost / Unit"
            value={`Rp ${money(
              costPerUnit
            )}`}
          />
          <Row
            label="Total Bobot"
            value={`${num(
              totalWeight
            )} Kg`}
          />
          <Row
            label="Performa"
            value={
              Number(data.survival_rate) >= 95
                ? "Sangat Baik"
                : Number(
                    data.survival_rate
                  ) >= 85
                ? "Baik"
                : "Perlu Evaluasi"
            }
          />

          <h3 className="font-semibold pt-5 mt-2 border-t flex items-center gap-2">
            <Warehouse size={16} />
            Informasi Kandang
          </h3>

          <Row
            label="Nama Kandang"
            value={data.warehouse_name}
          />
          <Row
            label="Kode"
            value={data.warehouse_code}
          />
          <Row
            label="Alamat"
            value={data.warehouse_address}
          />
          <Row
            label="Kapasitas"
            value={`${num(
              data.warehouse_capacity
            )} ${
              data.product_unit_symbol ||
              ""
            }`}
          />
          <Row
            label="Sisa slot saat ini"
            value={`${num(
              availableSlot > 0 ? availableSlot : 0
            )} ${data.product_unit_symbol || ""}`}
          />          
          <div className="mt-6 flex justify-end gap-3 flex-wrap pt-2">
            <ActionButton
              variant="secondary"
              icon={Pencil}
              onClick={() =>
                router.push(
                  `/dashboard/${unitId}/organisasi/populasi/${id}/edit`
                )
              }
            >
              Edit
            </ActionButton>

            <ActionButton
              variant="danger"
              icon={Trash2}
              onClick={() => alert("Fitur hapus")}
            >
              Hapus
            </ActionButton>
          </div>
        </GlassCard>
      </div>

      {/* DETAIL */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* INFO BATCH */}
        <GlassCard className="p-5 space-y-3 xl:col-span-2">
          <h3 className="font-semibold flex items-center gap-2">
            <Package size={16} />
            Informasi Batch
          </h3>
          <Row
            label="Kategori"
            value={data.animal_category_name}
          />
          <Row
            label="Jenis"
            value={data.animal_type_name}
          />
          <Row
            label="Sumber Masuk"
            value={data.source_name}
          />
          <Row
            label="Supplier"
            value={data.supplier_name}
          />
          <Row
            label="Tanggal Masuk"
            value={date(data.entry_date)}
          />
          <Row
            label="Umur Awal"
            value={`${num(
              data.avg_age_days
            )} Hari`}
          />
          <Row
            label="Bobot Rata-rata"
            value={`${num(
              data.avg_weight_kg
            )} Kg`}
          />
        </GlassCard>
      </div>

      {/* CATATAN */}
      <GlassCard className="p-5 space-y-3">
        <h3 className="font-semibold flex items-center gap-2">
          <FileText size={16} />
          Catatan
        </h3>

        <div className="text-sm opacity-80 whitespace-pre-wrap">
          {data.notes || "-"}
        </div>
      </GlassCard>
    </div>
  );
}

function Row({
  label,
  value,
}: {
  label: string;
  value: any;
}) {
  return (
    <div className="flex justify-between gap-5 border-b pb-2 last:border-0">
      <span className="text-sm opacity-60">
        {label}
      </span>
      <span className="text-sm font-medium text-right">
        {value || "-"}
      </span>
    </div>
  );
}