//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\laporan\populasi\page.tsx
//=================================================================================

"use client";

import { useParams, useRouter } from "next/navigation";
import {
  Users,
  TrendingUp,
  ArrowDownToLine,
  ArrowRightLeft,
  Skull,
  ShieldX,
  ArrowLeft,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import StatusPill from "@/components/ui/common/StatusPill";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function LaporanPopulasiPage() {
  const router = useRouter();   
  const params = useParams();
  const unitId = params?.unitId as string;

  if (!unitId) return null;

  const rows = [
    {
      kandang: "Kandang A",
      awal: 2100,
      masuk: 120,
      keluar: 48,
      akhir: 2172,
      status: "Stabil",
    },
    {
      kandang: "Kandang B",
      awal: 1800,
      masuk: 90,
      keluar: 72,
      akhir: 1818,
      status: "Naik",
    },
    {
      kandang: "Kandang C",
      awal: 2400,
      masuk: 60,
      keluar: 110,
      akhir: 2350,
      status: "Turun",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Laporan Populasi"
        subtitle="Analisa perubahan populasi, mutasi, mortalitas, dan kapasitas"
        icon={<Users size={24} />}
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
        <SummaryCard icon={Users} label="Populasi Aktif" value="8.420" />
        <SummaryCard icon={ArrowDownToLine} label="Masuk Bulan Ini" value="270" />
        <SummaryCard icon={Skull} label="Mortalitas" value="1.8%" />
        <SummaryCard icon={TrendingUp} label="Growth Net" value="+96" />
      </div>

      {/* KPI */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <GlassCard className="p-5 xl:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Indikator Populasi</h3>
            <StatusPill label="Live Report" color="green" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">Mutasi Internal</div>
              <div className="text-xl font-bold mt-1">74 Ekor</div>
            </div>

            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">Afkir</div>
              <div className="text-xl font-bold mt-1">32 Ekor</div>
            </div>

            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">Kapasitas Terisi</div>
              <div className="text-xl font-bold mt-1">86%</div>
            </div>

            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">Trend Bulanan</div>
              <div className="text-xl font-bold mt-1">Positif</div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Insight</h3>

          <div className="rounded-2xl border p-4 flex gap-3">
            <ArrowRightLeft size={18} />
            <p className="text-sm">
              Mutasi tertinggi terjadi di Kandang B.
            </p>
          </div>

          <div className="rounded-2xl border p-4 flex gap-3">
            <ShieldX size={18} />
            <p className="text-sm">
              Afkir turun 12% dibanding bulan lalu.
            </p>
          </div>

          <div className="rounded-2xl border p-4 flex gap-3">
            <Skull size={18} />
            <p className="text-sm">
              Mortalitas masih dalam batas aman.
            </p>
          </div>
        </GlassCard>
      </div>

      {/* Table */}
      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Per Kandang</h3>
          <StatusPill label="Updated" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Kandang</th>
                <th className="text-left py-3">Awal</th>
                <th className="text-left py-3">Masuk</th>
                <th className="text-left py-3">Keluar</th>
                <th className="text-left py-3">Akhir</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.kandang}</td>
                  <td className="py-3">{row.awal}</td>
                  <td className="py-3">{row.masuk}</td>
                  <td className="py-3">{row.keluar}</td>
                  <td className="py-3">{row.akhir}</td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={
                        row.status === "Naik"
                          ? "green"
                          : row.status === "Turun"
                          ? "yellow"
                          : "blue"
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