//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\penjualan\page.tsx
//=================================================================================

"use client";

import { useParams } from "next/navigation";
import {
  ShoppingBag,
  Users,
  ClipboardList,
  Receipt,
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

export default function PenjualanPage() {
  const params = useParams();
  const unitId = params?.unitId as string;

  if (!unitId) return null;

  const ROOT = `/dashboard/${unitId}/organisasi/penjualan`;

  const menu = [
    { label: "Customer", href: `${ROOT}/customer`, icon: Users },
    { label: "Order", href: `${ROOT}/order`, icon: ClipboardList },
    { label: "Invoice", href: `${ROOT}/invoice`, icon: Receipt },
    { label: "Pembayaran", href: `${ROOT}/pembayaran`, icon: Wallet },
  ];

  const stats = [
    ["Target Bulanan", 78],
    ["Invoice Tertagih", 84],
    ["Retensi Customer", 91],
    ["Margin Penjualan", 73],
  ];

  const alerts = [
    "3 invoice jatuh tempo minggu ini",
    "Customer baru masuk hari ini",
    "Order panen batch BR-24 siap kirim",
    "Penjualan naik 12% dibanding minggu lalu",
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Dashboard Penjualan"
        subtitle="Kelola customer, order, invoice, pembayaran, dan omzet"
        icon={<ShoppingBag size={24} />}
        gradient
        className="mt-3"
      />

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <SummaryCard icon={TrendingUp} label="Omzet Bulan Ini" value="Rp 486 Jt" />
        <SummaryCard icon={Users} label="Customer Aktif" value="38" />
        <SummaryCard icon={ClipboardList} label="Order Aktif" value="14" />
        <SummaryCard icon={Wallet} label="Piutang" value="Rp 72 Jt" />
      </div>

      {/* Quick Menu */}
      <GlassCard className="p-5">
        <h3 className="font-semibold text-sm mb-4">Akses Cepat Penjualan</h3>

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
            <h3 className="font-semibold text-sm">Indikator Penjualan</h3>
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
            <h3 className="font-semibold text-sm">Insight Penjualan</h3>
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
        Semua transaksi penjualan terhubung ke produksi, stok, laporan, dan profit usaha.
      </GlassCard>
    </div>
  );
}