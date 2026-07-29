//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\pakan\page.tsx
//=================================================================================

"use client";

import { useParams } from "next/navigation";
import {
  Wheat,
  Package,
  ShoppingCart,
  Truck,
  BarChart3,
  AlertTriangle,
  Boxes,
  Activity,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import StatusPill from "@/components/ui/common/StatusPill";

export default function PakanPage() {
  const params = useParams();
  const unitId = params?.unitId as string;

  if (!unitId) return null;

  const ROOT = `/dashboard/${unitId}/organisasi/pakan`;

  const menu = [
    { label: "Stok Pakan", href: `${ROOT}/stok`, icon: Package },
    { label: "Pembelian", href: `${ROOT}/pembelian`, icon: ShoppingCart },
    { label: "Distribusi", href: `${ROOT}/distribusi`, icon: Truck },
    { label: "Konsumsi", href: `${ROOT}/konsumsi`, icon: BarChart3 },
  ];

  const alerts = [
    "Stok Jagung tinggal 3 hari",
    "Harga konsentrat naik 4.2%",
    "Kandang B konsumsi di atas normal",
    "Pengiriman dedak tiba besok pagi",
  ];

  const gudang = [
    ["Jagung", 68],
    ["Konsentrat", 42],
    ["Dedak", 81],
    ["Premix", 26],
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Dashboard Pakan"
        subtitle="Kontrol stok, pembelian, distribusi, dan efisiensi konsumsi pakan"
        icon={<Wheat size={24} />}
        gradient
        className="mt-3"
      />

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <SummaryCard icon={Boxes} label="Total Stok" value="24.8 Ton" />
        <SummaryCard icon={ShoppingCart} label="Belanja Bulan Ini" value="Rp 186 Jt" />
        <SummaryCard icon={Truck} label="Distribusi Hari Ini" value="3.2 Ton" />
        <SummaryCard icon={BarChart3} label="FCR Estimasi" value="1.61" />
      </div>

      {/* Quick Menu */}
      <GlassCard className="p-5">
        <h3 className="font-semibold text-sm mb-4">Akses Cepat Modul Pakan</h3>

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
        {/* Stock */}
        <GlassCard className="p-5 xl:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Status Gudang Pakan</h3>
            <StatusPill label="Realtime" color="green" />
          </div>

          <div className="space-y-4">
            {gudang.map(([name, value]) => (
              <div key={String(name)}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{name}</span>
                  <span>{value}%</span>
                </div>

                <div className="h-2 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                  <div
                    className={`h-full ${
                      Number(value) <= 30
                        ? "bg-red-500"
                        : Number(value) <= 50
                        ? "bg-yellow-500"
                        : "bg-emerald-500"
                    }`}
                    style={{ width: `${value}%` }}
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
            <h3 className="font-semibold text-sm">Alert & Insight</h3>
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
        Semua pergerakan pakan akan mempengaruhi biaya produksi, performa
        ternak, dan laporan profit unit usaha.
      </GlassCard>
    </div>
  );
}