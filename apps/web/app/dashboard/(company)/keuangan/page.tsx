//==================================================
// apps\web\app\dashboard\(company)\keuangan\page.tsx
//==================================================

"use client";

import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowDownUp,
  Building2,
  FileText,
  Landmark,
  Percent,
  PiggyBank,
  CreditCard,
  Layers,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";

export default function DashboardKeuangan() {
  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Keuangan"
        subtitle="Ringkasan kondisi keuangan, arus kas, kewajiban, dan performa perusahaan"
        icon={<CreditCard size={24} />}
        gradient
        className="mt-3"
      />
      
      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-3 gap-6">
        <SummaryCard icon={Wallet} label="Saldo Kas" value="Rp 3,2 M" accent="emerald" />
        <SummaryCard icon={TrendingUp} label="Pendapatan" value="Rp 5,6 M" accent="blue" />
        <SummaryCard icon={TrendingDown} label="Beban Biaya" value="Rp 3,9 M" accent="red" />
        <SummaryCard icon={ArrowDownUp} label="Cashflow Bersih" value="+ Rp 1,7 M" accent="teal" />
        <SummaryCard icon={CreditCard} label="Hutang" value="Rp 1,1 M" accent="yellow" />
        <SummaryCard icon={Layers} label="Piutang" value="Rp 860 Jt" accent="indigo" />
      </div>

      {/* ================= INSIGHT ================= */}
      <GlassCard className="border-yellow-300/40 dark:border-yellow-500/30">
        <h2 className="text-sm font-semibold text-yellow-700 dark:text-yellow-300 mb-3">
          Insight Keuangan
        </h2>

        <ul className="text-sm space-y-2 text-gray-700 dark:text-gray-300">
          <li>• Cashflow positif selama 3 bulan berturut-turut</li>
          <li>• Rasio hutang terhadap pendapatan berada di level aman</li>
          <li>• Beban operasional meningkat 6% dibanding periode lalu</li>
        </ul>
      </GlassCard>

    </div>
  );
}
