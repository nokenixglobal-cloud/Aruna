//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\populasi\kandang\page.tsx
//=================================================================================

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Warehouse,
  Home,
  Users,
  Gauge,
  Thermometer,
  ShieldCheck,
  AlertTriangle,
  Plus,
  ArrowLeft,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";

type Kandang = {
  id: string;
  name: string;
  code?: string;
  type?: string;
  capacity?: number;
  animal_category?: string;
  product_unit?: string;
  temperature?: number;
  isi?: number;
  sisa_slot?: number;
};

export default function PopulasiKandangPage() {
  const router = useRouter();
  const params = useParams();
  const unitId = params?.unitId as string;

  const API = process.env.NEXT_PUBLIC_API_URL;

  const [kandang, setKandang] = useState<Kandang[]>([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);
  const [detailData, setDetailData] = useState<any[]>([]);
  
  if (!unitId) return null;

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch(
        `${API}/units/${unitId}/warehouses`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!res.ok) return;
      const json = await res.json();
      const list = Array.isArray(json)
        ? json
        : json.data || [];
      setKandang(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (unitId) loadData();
  }, [unitId]);
  const totalKapasitas = kandang.reduce(
    (a, b) => a + Number(b.capacity || 0),
    0
  );

  const totalIsi = kandang.reduce(
    (a, b) => a + Number(b.isi || 0),
    0
  );

  const utilisasi =
    totalKapasitas > 0
      ? Math.round((totalIsi / totalKapasitas) * 100)
      : 0;

  //================= LOAD DETAIL ===================//      
  const loadDetail = async (id: string) => {
    if (openId === id) {
      setOpenId(null);
      return;
    }
    const res = await fetch(
      `${API}/units/${unitId}/warehouses/${id}/population-detail`,
      {
        credentials: "include",
      }
    );
    const json = await res.json();

    setDetailData(
      Array.isArray(json)
        ? json
        : json.data || []
    );
    setOpenId(id);
  };

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Manajemen Kandang"
        subtitle="Pantau kapasitas, populasi, kondisi kandang, dan performa operasional"
        icon={<Warehouse size={24} />}
        gradient
        className="mt-3"
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <SummaryCard
          icon={Home}
          label="Total Kandang"
          value={`${kandang.length} Unit`}
        />

        <SummaryCard
          icon={Users}
          label="Total Isi"
          value={String(totalIsi)}
        />

        <SummaryCard
          icon={Gauge}
          label="Utilisasi"
          value={`${utilisasi}%`}
        />

        <SummaryCard
          icon={ShieldCheck}
          label="Status Umum"
          value="Stabil"
        />
      </div>

      {/* Action */}
      <GlassCard className="p-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h3 className="font-semibold text-sm">
              Kontrol Kandang
            </h3>

            <p className="text-sm text-gray-500 mt-1">
              Tambah kandang baru, edit kapasitas, dan monitoring realtime.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <ActionButton
              label="Tambah Kandang"
              icon={Plus}
              onClick={() =>
                router.push(
                  `/dashboard/${unitId}/organisasi/pengaturan/kandang`
                )
              }
            />

            <ActionButton
              label="Export Data"
              variant="secondary"
            />
          </div>
        </div>
      </GlassCard>

      {/* Cards Kandang */}
      {loading ? (
        <GlassCard className="p-5 text-sm">
          Memuat data kandang...
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {kandang.map((item, i) => {
            const kapasitas =
              Number(item.capacity || 0);

            const isi =
              Number(item.isi || 0);

            const sisaSlot =
              Number(item.sisa_slot || 0);

            const satuan =
              item.product_unit || "";              
            const persen =
              kapasitas > 0
                ? Math.round(
                    (isi / kapasitas) * 100
                  )
                : 0;

            const status =
              persen >= 95
                ? "Penuh"
                : persen >= 80
                ? "Siaga"
                : "Normal";

            return (
              <GlassCard
                key={item.id}
                className="p-5 space-y-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-lg">
                      {item.name}
                      <span className="mx-2 text-gray-400">|</span>
                      <span className="text-sm font-medium text-gray-500">
                        {item.animal_category || "-"}
                      </span>
                    </h3>

                    <p className="text-sm text-gray-500">
                      {item.type || item.code || "-"}
                    </p>
                  </div>

                  <StatusPill
                    label={status}
                    color={
                      status === "Normal"
                        ? "green"
                        : status === "Penuh"
                        ? "red"
                        : "yellow"
                    }
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-2xl border p-4">
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Kapasitas</span>
                      <span>{satuan}</span>
                    </div>

                    <div className="text-xl font-bold mt-2 text-right">
                      {kapasitas.toLocaleString("id-ID")}
                    </div>
                  </div>

                  <div
                    onClick={() => loadDetail(item.id)}
                    className="rounded-2xl border p-4 cursor-pointer hover:bg-gray-50"
                  >
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Terisi</span>
                      <span>{satuan}</span>
                    </div>

                    <div className="text-xl font-bold mt-2 text-right">
                      {isi.toLocaleString("id-ID")}
                    </div>
                  </div>

                  <div className="rounded-2xl border p-4">
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Sisa Slot</span>
                      <span>{satuan}</span>
                    </div>

                    <div className="text-xl font-bold mt-2 text-right">
                      {sisaSlot.toLocaleString("id-ID")}
                    </div>
                  </div>

                  <div className="rounded-2xl border p-4">
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center gap-2">
                        <Thermometer size={16} />
                        <span>Suhu</span>
                      </div>

                      <span>°C</span>
                    </div>

                    <div className="text-xl font-bold mt-2 text-right">
                      {Number(item.temperature ?? 0).toLocaleString("id-ID")}
                    </div>
                  </div>
                </div>
                {openId === item.id && (
                  <div className="rounded-2xl border p-4 space-y-2">
                    {detailData.map((row, i) => (
                      <div
                        key={i}
                        className="grid grid-cols-[40px_120px_1fr_120px] gap-3 text-sm items-center"
                      >
                        <span>{i + 1}.</span>

                        <span>
                          {new Date(row.entry_date)
                            .toLocaleDateString("id-ID")}
                        </span>

                        <span>{row.animal_type}</span>

                        <span className="text-right">
                          {Number(row.qty).toLocaleString("id-ID")} {row.unit}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                {/* Progress */}
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Utilisasi</span>
                    <span>{persen}%</span>
                  </div>

                  <div className="h-3 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                    <div
                      className={`h-full ${
                        persen >= 95
                          ? "bg-red-500"
                          : persen >= 80
                          ? "bg-yellow-500"
                          : "bg-emerald-500"
                      }`}
                      style={{
                        width: `${persen}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Alert */}
                {persen >= 95 && (
                  <div className="rounded-2xl border border-red-200 bg-red-50 p-4 flex gap-3">
                    <AlertTriangle
                      size={18}
                      className="text-red-500"
                    />

                    <p className="text-sm text-red-700">
                      Kapasitas hampir penuh.
                      Disarankan mutasi populasi.
                    </p>
                  </div>
                )}
              </GlassCard>
            );
          })}
        </div>
      )}

      {/* Footer */}
      <GlassCard className="p-5 text-sm text-gray-600 dark:text-gray-400">
        Semua perubahan kandang akan mempengaruhi modul populasi, mutasi,
        kesehatan, dan produksi secara otomatis.
      </GlassCard>
    </div>
  );
}