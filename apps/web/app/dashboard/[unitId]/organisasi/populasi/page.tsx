//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\populasi\page.tsx
//=================================================================================

"use client";

import { useParams } from "next/navigation";
import {
  PawPrint,
  ArrowDownToLine,
  ArrowRightLeft,
  Warehouse,
  ShieldX,
  Skull,
  Activity,
  TrendingUp,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import StatusPill from "@/components/ui/common/StatusPill";

export default function PopulasiPage() {
  const params = useParams();
  const unitId = params?.unitId as string;

  if (!unitId) return null;

  const ROOT = `/dashboard/${unitId}/organisasi/populasi`;

  const menu = [
    { label: "Ternak Masuk", href: `${ROOT}/masuk`, icon: ArrowDownToLine },
    { label: "Mutasi", href: `${ROOT}/mutasi`, icon: ArrowRightLeft },
    { label: "Kandang", href: `${ROOT}/kandang`, icon: Warehouse },
    { label: "Afkir", href: `${ROOT}/afkir`, icon: ShieldX },
    { label: "Mati", href: `${ROOT}/mati`, icon: Skull },
  ];

  const logs = [
    "120 ekor masuk ke Kandang A",
    "Mutasi 35 ekor ke Kandang C",
    "3 ekor mati karena sakit",
    "Afkir 12 ekor non produktif",
    "Kandang B hampir penuh",
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Dashboard Populasi"
        subtitle="Pusat kendali populasi ternak aktif dan pergerakannya"
        icon={<PawPrint size={24} />}
        gradient
        className="mt-3"
      />

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <SummaryCard icon={PawPrint} label="Total Populasi" value="12.480" />
        <SummaryCard icon={ArrowDownToLine} label="Masuk Bulan Ini" value="620" />
        <SummaryCard icon={Skull} label="Mortalitas" value="54" />
        <SummaryCard icon={TrendingUp} label="Growth Rate" value="+4.8%" />
      </div>

      {/* Quick Action */}
      <GlassCard className="p-5">
        <h2 className="text-sm font-semibold mb-4 text-gray-700 dark:text-gray-300">
          Akses Cepat
        </h2>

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

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Kapasitas Kandang */}
        <GlassCard className="p-5 xl:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Status Kandang</h3>
            <StatusPill label="Realtime" color="green" />
          </div>

          <div className="space-y-4">
            {[
              ["Kandang A", 90],
              ["Kandang B", 76],
              ["Kandang C", 100],
              ["Kandang D", 43],
            ].map(([name, percent]) => (
              <div key={String(name)}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{name}</span>
                  <span>{percent}%</span>
                </div>

                <div className="h-2 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Activity */}
        <GlassCard className="p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Activity size={18} />
            <h3 className="font-semibold text-sm">Aktivitas Terbaru</h3>
          </div>

          <div className="space-y-3 text-sm">
            {logs.map((item, i) => (
              <div
                key={i}
                className="p-3 rounded-xl bg-white/60 dark:bg-white/5 border"
              >
                {item}
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Footer */}
      <GlassCard className="p-5 text-sm text-gray-600 dark:text-gray-400">
        Semua transaksi populasi akan otomatis terhubung ke modul laporan,
        produksi, kesehatan, dan penjualan.
      </GlassCard>
    </div>
  );
}