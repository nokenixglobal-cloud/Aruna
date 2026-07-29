//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\produksi\page.tsx
//=================================================================================

"use client";

import { useParams } from "next/navigation";
import {
  Factory,
  Scale,
  Beef,
  Milk,
  Egg,
  TrendingUp,
  Activity,
  AlertTriangle,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import StatusPill from "@/components/ui/common/StatusPill";

export default function ProduksiPage() {
  const params = useParams();
  const unitId = params?.unitId as string;

  if (!unitId) return null;

  const ROOT = `/dashboard/${unitId}/organisasi/produksi`;

  const menu = [
    { label: "Bobot", href: `${ROOT}/bobot`, icon: Scale },
    { label: "Panen", href: `${ROOT}/panen`, icon: Beef },
    { label: "Susu", href: `${ROOT}/susu`, icon: Milk },
    { label: "Telur", href: `${ROOT}/telur`, icon: Egg },
  ];

  const stats = [
    ["Produktivitas", 91],
    ["Kualitas Output", 88],
    ["Efisiensi Pakan", 84],
    ["Target Bulanan", 76],
  ];

  const alerts = [
    "Bobot Kandang B di bawah target",
    "Panen batch BR-24 siap 3 hari lagi",
    "Produksi telur naik 6% minggu ini",
    "Susu pagi ini melebihi target",
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Dashboard Produksi"
        subtitle="Pantau hasil usaha ternak: bobot, panen, susu, dan telur"
        icon={<Factory size={24} />}
        gradient
        className="mt-3"
      />

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <SummaryCard icon={TrendingUp} label="Produktivitas" value="91%" />
        <SummaryCard icon={Scale} label="ADG Rata-rata" value="1.28 Kg" />
        <SummaryCard icon={Egg} label="Output Hari Ini" value="3.420" />
        <SummaryCard icon={Beef} label="Panen Siap" value="620 Ekor" />
      </div>

      {/* Quick Menu */}
      <GlassCard className="p-5">
        <h3 className="font-semibold text-sm mb-4">Akses Cepat Produksi</h3>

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
        {/* KPI */}
        <GlassCard className="p-5 xl:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Indikator Produksi</h3>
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
            <h3 className="font-semibold text-sm">Insight Produksi</h3>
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
        Semua data produksi terhubung ke pakan, populasi, penjualan, dan laporan profit.
      </GlassCard>
    </div>
  );
}