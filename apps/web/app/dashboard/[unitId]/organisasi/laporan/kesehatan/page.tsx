//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\laporan\kesehatan\page.tsx
//=================================================================================

"use client";

import { useParams, useRouter } from "next/navigation";
import {
  HeartPulse,
  ShieldPlus,
  Syringe,
  Pill,
  Lock,
  TrendingUp,
  ArrowLeft,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import StatusPill from "@/components/ui/common/StatusPill";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function LaporanKesehatanPage() {
  const router = useRouter();    
  const params = useParams();
  const unitId = params?.unitId as string;

  if (!unitId) return null;

  const rows = [
    {
      kandang: "Kandang A",
      sehat: "96%",
      vaksin: "Lengkap",
      kasus: 1,
      status: "Prima",
    },
    {
      kandang: "Kandang B",
      sehat: "91%",
      vaksin: "Lengkap",
      kasus: 4,
      status: "Pantau",
    },
    {
      kandang: "Kandang C",
      sehat: "95%",
      vaksin: "Lengkap",
      kasus: 2,
      status: "Baik",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Laporan Kesehatan"
        subtitle="Analisa kesehatan ternak, vaksinasi, karantina, dan kasus medis"
        icon={<HeartPulse size={24} />}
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
        <SummaryCard icon={ShieldPlus} label="Tingkat Sehat" value="94%" />
        <SummaryCard icon={Syringe} label="Coverage Vaksin" value="88%" />
        <SummaryCard icon={Pill} label="Kasus Aktif" value="7" />
        <SummaryCard icon={TrendingUp} label="Trend Medis" value="Membaik" />
      </div>

      {/* KPI */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <GlassCard className="p-5 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-sm">Ringkasan Kesehatan</h3>
            <StatusPill label="Live Report" color="green" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">Karantina Aktif</div>
              <div className="text-xl font-bold mt-1">39 Ekor</div>
            </div>

            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">Recovery Rate</div>
              <div className="text-xl font-bold mt-1">91%</div>
            </div>

            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">Pemeriksaan Hari Ini</div>
              <div className="text-xl font-bold mt-1">265</div>
            </div>

            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">Biosecurity</div>
              <div className="text-xl font-bold mt-1">96%</div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Insight Medis</h3>

          <div className="rounded-2xl border p-4 flex gap-3">
            <Lock size={18} />
            <p className="text-sm">
              Karantina menurun dibanding minggu lalu.
            </p>
          </div>

          <div className="rounded-2xl border p-4 flex gap-3">
            <Syringe size={18} />
            <p className="text-sm">
              Jadwal vaksin berikutnya 3 hari lagi.
            </p>
          </div>

          <div className="rounded-2xl border p-4 flex gap-3">
            <Pill size={18} />
            <p className="text-sm">
              Kasus flu ringan dominan bulan ini.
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
                <th className="text-left py-3">Sehat</th>
                <th className="text-left py-3">Vaksin</th>
                <th className="text-left py-3">Kasus</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.kandang}</td>
                  <td className="py-3">{row.sehat}</td>
                  <td className="py-3">{row.vaksin}</td>
                  <td className="py-3">{row.kasus}</td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={
                        row.status === "Prima"
                          ? "green"
                          : row.status === "Baik"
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