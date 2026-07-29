//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\pakan\stok\page.tsx
//=================================================================================

"use client";

import { useParams, useRouter } from "next/navigation";
import {
  Package,
  Boxes,
  AlertTriangle,
  Warehouse,
  TrendingDown,
  Scale,
  ArrowLeft,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import StatusPill from "@/components/ui/common/StatusPill";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function PakanStokPage() {
  const router = useRouter();      
  const params = useParams();
  const unitId = params?.unitId as string;

  if (!unitId) return null;

  const items = [
    {
      nama: "Jagung",
      stok: "8.4 Ton",
      minimum: "5 Ton",
      lokasi: "Gudang A",
      status: "Aman",
    },
    {
      nama: "Konsentrat",
      stok: "3.1 Ton",
      minimum: "4 Ton",
      lokasi: "Gudang B",
      status: "Menipis",
    },
    {
      nama: "Dedak",
      stok: "9.6 Ton",
      minimum: "4 Ton",
      lokasi: "Gudang A",
      status: "Aman",
    },
    {
      nama: "Premix",
      stok: "420 Kg",
      minimum: "500 Kg",
      lokasi: "Gudang C",
      status: "Kritis",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Stok Pakan"
        subtitle="Pantau persediaan gudang, batas minimum, dan kebutuhan restock"
        icon={<Package size={24} />}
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
        <SummaryCard icon={Boxes} label="Total Persediaan" value="24.8 Ton" />
        <SummaryCard icon={Warehouse} label="Gudang Aktif" value="3 Unit" />
        <SummaryCard icon={TrendingDown} label="Pemakaian / Hari" value="1.2 Ton" />
        <SummaryCard icon={AlertTriangle} label="Item Kritis" value="2" />
      </div>

      {/* Action */}
      <GlassCard className="p-5">
        <div className="flex flex-wrap gap-3">
          <ActionButton label="Tambah Stok Masuk" />
          <ActionButton label="Penyesuaian Stok" variant="secondary" />
          <ActionButton label="Export Gudang" variant="secondary" />
        </div>
      </GlassCard>

      {/* Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {items.map((item, i) => (
          <GlassCard key={i} className="p-5 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold text-lg">{item.nama}</h3>
                <p className="text-sm text-gray-500">{item.lokasi}</p>
              </div>

              <StatusPill
                label={item.status}
                color={
                  item.status === "Aman"
                    ? "green"
                    : item.status === "Menipis"
                    ? "yellow"
                    : "red"
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border p-4">
                <div className="text-xs text-gray-500">Stok Saat Ini</div>
                <div className="text-xl font-bold mt-1">{item.stok}</div>
              </div>

              <div className="rounded-2xl border p-4">
                <div className="text-xs text-gray-500">Batas Minimum</div>
                <div className="text-xl font-bold mt-1">{item.minimum}</div>
              </div>
            </div>

            <div className="rounded-2xl border p-4 flex gap-3">
              <Scale size={18} />
              <p className="text-sm">
                Pastikan stok selalu di atas batas minimum operasional.
              </p>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Footer */}
      <GlassCard className="p-5 text-sm text-gray-600 dark:text-gray-400">
        Sistem stok akan otomatis berkurang saat distribusi dan konsumsi pakan
        tercatat di kandang.
      </GlassCard>
    </div>
  );
}