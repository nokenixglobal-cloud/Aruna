//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\laporan\produksi\page.tsx
//=================================================================================

"use client";

import { useParams, useRouter } from "next/navigation";
import {
  Factory,
  Scale,
  Beef,
  Milk,
  Egg,
  TrendingUp,
  ArrowLeft,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import StatusPill from "@/components/ui/common/StatusPill";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function LaporanProduksiPage() {
  const router = useRouter();   
  const params = useParams();
  const unitId = params?.unitId as string;

  if (!unitId) return null;

  const rows = [
    {
      unit: "Broiler",
      output: "1.97 Ton",
      target: "1.85 Ton",
      efisiensi: "106%",
      status: "Excellent",
    },
    {
      unit: "Layer",
      output: "3.335 Butir",
      target: "3.100 Butir",
      efisiensi: "108%",
      status: "Optimal",
    },
    {
      unit: "Dairy",
      output: "1.003 L",
      target: "950 L",
      efisiensi: "105%",
      status: "Baik",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Laporan Produksi"
        subtitle="Analisa hasil panen, bobot, susu, telur, dan capaian target"
        icon={<Factory size={24} />}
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
        <SummaryCard icon={TrendingUp} label="Produktivitas" value="91%" />
        <SummaryCard icon={Scale} label="ADG Avg" value="56 gr" />
        <SummaryCard icon={Beef} label="Panen" value="1.97 Ton" />
        <SummaryCard icon={Egg} label="Output Harian" value="3.335" />
      </div>

      {/* KPI */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <GlassCard className="p-5 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-sm">Ringkasan Produksi</h3>
            <StatusPill label="Live Report" color="green" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">Panen Siap Jual</div>
              <div className="text-xl font-bold mt-1">620 Ekor</div>
            </div>

            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">Susu Grade A</div>
              <div className="text-xl font-bold mt-1">82%</div>
            </div>

            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">Hen Day Rate</div>
              <div className="text-xl font-bold mt-1">89%</div>
            </div>

            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">Trend Mingguan</div>
              <div className="text-xl font-bold mt-1">Naik</div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Insight Produksi</h3>

          <div className="rounded-2xl border p-4 flex gap-3">
            <Milk size={18} />
            <p className="text-sm">
              Produksi susu naik 5% minggu ini.
            </p>
          </div>

          <div className="rounded-2xl border p-4 flex gap-3">
            <Egg size={18} />
            <p className="text-sm">
              Layer A menjadi kontributor utama telur.
            </p>
          </div>

          <div className="rounded-2xl border p-4 flex gap-3">
            <Beef size={18} />
            <p className="text-sm">
              Batch BR-24004 siap panen premium.
            </p>
          </div>
        </GlassCard>
      </div>

      {/* Table */}
      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Per Unit Produksi</h3>
          <StatusPill label="Updated" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Unit</th>
                <th className="text-left py-3">Output</th>
                <th className="text-left py-3">Target</th>
                <th className="text-left py-3">Efisiensi</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.unit}</td>
                  <td className="py-3">{row.output}</td>
                  <td className="py-3">{row.target}</td>
                  <td className="py-3">{row.efisiensi}</td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={
                        row.status === "Excellent"
                          ? "green"
                          : row.status === "Optimal"
                          ? "blue"
                          : "yellow"
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}