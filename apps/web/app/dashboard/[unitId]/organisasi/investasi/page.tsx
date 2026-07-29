//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\investasi\page.tsx
//=================================================================================

"use client";

import { useParams } from "next/navigation";
import {
  Landmark,
  Wallet,
  Users,
  PiggyBank,
  TrendingUp,
  BadgeDollarSign,
  HandCoins,
  BanknoteArrowDown,
  Activity,
  ShieldCheck,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import StatusPill from "@/components/ui/common/StatusPill";

export default function InvestasiPage() {
  const params = useParams();
  const unitId = params?.unitId as string;

  if (!unitId) return null;

  const ROOT = `/dashboard/${unitId}/organisasi/investasi`;

  const menu = [
    { label: "Paket", href: `${ROOT}/paket`, icon: PiggyBank },
    { label: "Investor", href: `${ROOT}/investor`, icon: Users },
    { label: "Setoran", href: `${ROOT}/setoran`, icon: Wallet },
    { label: "Bagi Hasil", href: `${ROOT}/bagi-hasil`, icon: HandCoins },
    { label: "Penarikan", href: `${ROOT}/penarikan`, icon: BanknoteArrowDown },
  ];

  const logs = [
    "Investor baru bergabung paket Sapi Potong",
    "Setoran Rp 25.000.000 diterima",
    "Bagi hasil periode April diproses",
    "1 kontrak investasi jatuh tempo",
    "Portofolio kambing naik 8.2%",
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Dashboard Investasi"
        subtitle="Kelola investasi ternak, investor, profit sharing, dan portofolio"
        icon={<Landmark size={24} />}
        gradient
        className="mt-3"
      />

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <SummaryCard icon={Wallet} label="Dana Kelola" value="Rp 2.48 M" />
        <SummaryCard icon={Users} label="Investor Aktif" value="186" />
        <SummaryCard icon={PiggyBank} label="Paket Berjalan" value="24" />
        <SummaryCard icon={TrendingUp} label="ROI Bulan Ini" value="+12.4%" />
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

      {/* Main */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Portfolio */}
        <GlassCard className="p-5 xl:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Portofolio Aktif</h3>
            <StatusPill label="Realtime" color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InteractiveCard
              title="Sapi Potong Premium"
              description="42 investor aktif"
              icon={BadgeDollarSign}
            />
            <InteractiveCard
              title="Kambing Qurban"
              description="31 investor aktif"
              icon={ShieldCheck}
            />
            <InteractiveCard
              title="Ayam Petelur Produktif"
              description="57 investor aktif"
              icon={TrendingUp}
            />
            <InteractiveCard
              title="Bebek Pedaging"
              description="18 investor aktif"
              icon={Wallet}
            />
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
        Semua transaksi investasi otomatis terhubung ke populasi, produksi,
        penjualan, dan laporan keuangan.
      </GlassCard>
    </div>
  );
}