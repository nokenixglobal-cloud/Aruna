//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\kesehatan\page.tsx
//=================================================================================

"use client";

import { useParams } from "next/navigation";
import {
  ShieldPlus,
  Syringe,
  Stethoscope,
  Pill,
  Lock,
  AlertTriangle,
  HeartPulse,
  Activity,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import StatusPill from "@/components/ui/common/StatusPill";

export default function KesehatanPage() {
  const params = useParams();
  const unitId = params?.unitId as string;

  if (!unitId) return null;

  const ROOT = `/dashboard/${unitId}/organisasi/kesehatan`;

  const menu = [
    { label: "Karantina", href: `${ROOT}/karantina`, icon: Lock },
    { label: "Pemeriksaan", href: `${ROOT}/pemeriksaan`, icon: Stethoscope },
    { label: "Pengobatan", href: `${ROOT}/pengobatan`, icon: Pill },
    { label: "Vaksin", href: `${ROOT}/vaksin`, icon: Syringe },
  ];

  const alerts = [
    "Kandang B perlu pemeriksaan lanjutan",
    "Jadwal vaksin batch BR-24 besok",
    "3 ekor dalam observasi karantina",
    "Tren kesehatan minggu ini membaik",
  ];

  const stats = [
    ["Tingkat Sehat", 94],
    ["Vaksinasi", 88],
    ["Respon Obat", 79],
    ["Biosecurity", 96],
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Dashboard Kesehatan"
        subtitle="Pantau kondisi ternak, tindakan medis, vaksinasi, dan biosecurity"
        icon={<ShieldPlus size={24} />}
        gradient
        className="mt-3"
      />

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <SummaryCard icon={HeartPulse} label="Ternak Sehat" value="94%" />
        <SummaryCard icon={Stethoscope} label="Pemeriksaan Hari Ini" value="28" />
        <SummaryCard icon={Syringe} label="Vaksin Bulan Ini" value="1.240" />
        <SummaryCard icon={Pill} label="Kasus Aktif" value="7" />
      </div>

      {/* Quick Menu */}
      <GlassCard className="p-5">
        <h3 className="font-semibold text-sm mb-4">Akses Cepat Kesehatan</h3>

        <div className="flex flex-wrap gap-3">
          {menu.map((item, i) => (
            <QuickAction
              key={item.href}
              href={item.href}
              icon={item.icon}
              label={item.label}
              variant={i === 0 ? "primary" : "secondary"}
            />
          ))}
        </div>
      </GlassCard>

      {/* Main */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Status */}
        <GlassCard className="p-5 xl:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Indikator Kesehatan</h3>
            <StatusPill label="Realtime" color="green" />
          </div>

          <div className="space-y-4">
            {stats.map(([name, val]) => (
              <div key={String(name)}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{name}</span>
                  <span>{val}%</span>
                </div>

                <div className="h-2 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500"
                    style={{ width: `${val}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Alerts */}
        <GlassCard className="p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Activity size={18} />
            <h3 className="font-semibold text-sm">Alert Medis</h3>
          </div>

          {alerts.map((item, i) => (
            <div
              key={i}
              className="rounded-2xl border p-4 flex gap-3 bg-white/60 dark:bg-white/5"
            >
              <AlertTriangle size={18} className="text-yellow-500 mt-0.5" />
              <p className="text-sm">{item}</p>
            </div>
          ))}
        </GlassCard>
      </div>

      {/* Footer */}
      <GlassCard className="p-5 text-sm text-gray-600 dark:text-gray-400">
        Semua tindakan kesehatan terhubung ke populasi, mortalitas, produksi,
        dan laporan performa unit usaha.
      </GlassCard>
    </div>
  );
}