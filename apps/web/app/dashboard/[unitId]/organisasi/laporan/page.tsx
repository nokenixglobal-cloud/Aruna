//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\laporan\page.tsx
//=================================================================================

"use client";

import { useParams } from "next/navigation";
import {
  FileBarChart,
  Users,
  Factory,
  ShoppingBag,
  HeartPulse,
  Wallet,
  TrendingUp,
  Activity,
  AlertTriangle,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import StatusPill from "@/components/ui/common/StatusPill";

export default function LaporanPage() {
  const params = useParams();
  const unitId = params?.unitId as string;

  if (!unitId) return null;

  const ROOT = `/dashboard/${unitId}/organisasi/laporan`;

  const menu = [
    { label: "Populasi", href: `${ROOT}/populasi`, icon: Users },
    { label: "Produksi", href: `${ROOT}/produksi`, icon: Factory },
    { label: "Penjualan", href: `${ROOT}/penjualan`, icon: ShoppingBag },
    { label: "Kesehatan", href: `${ROOT}/kesehatan`, icon: HeartPulse },
    { label: "Profit", href: `${ROOT}/profit`, icon: Wallet },
  ];

  const stats = [
    ["Target Omzet", 82],
    ["Efisiensi Operasional", 76],
    ["Produktivitas Unit", 88],
    ["Kinerja Tim", 91],
  ];

  const alerts = [
    "Profit bulan ini naik 14%",
    "Biaya pakan menyumbang 62% total biaya",
    "Kandang C performa terbaik",
    "2 invoice masih outstanding",
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Dashboard Laporan"
        subtitle="Pusat analisa performa, keuangan, produksi, dan operasional"
        icon={<FileBarChart size={24} />}
        gradient
        className="mt-3"
      />

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <SummaryCard icon={TrendingUp} label="Omzet Bulan Ini" value="Rp 486 Jt" />
        <SummaryCard icon={Wallet} label="Profit Estimasi" value="Rp 118 Jt" />
        <SummaryCard icon={Factory} label="Produktivitas" value="91%" />
        <SummaryCard icon={Users} label="Populasi Aktif" value="8.420" />
      </div>

      {/* Quick Menu */}
      <GlassCard className="p-5">
        <h3 className="font-semibold text-sm mb-4">Akses Cepat Laporan</h3>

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
            <h3 className="font-semibold text-sm">Indikator Bisnis</h3>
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

        {/* Insight */}
        <GlassCard className="p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Activity size={18} />
            <h3 className="font-semibold text-sm">Insight Owner</h3>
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
        Semua laporan otomatis menarik data dari populasi, pakan, kesehatan,
        produksi, dan penjualan.
      </GlassCard>
    </div>
  );
}