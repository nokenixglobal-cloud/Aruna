//==========================================================
// apps\web\app\dashboard\(company)\reports\keuangan\page.tsx
//==========================================================

"use client";

import { Wallet, TrendingUp, TrendingDown } from "lucide-react";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";

export default function LaporanKeuanganPage() {
  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Laporan Keuangan"
        subtitle="Laba rugi, arus kas, dan neraca"
        icon={<Wallet size={16} />}
        gradient
        className="mt-3"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <SummaryCard icon={TrendingUp} label="Pendapatan" value="Rp 3,2 M" />
        <SummaryCard icon={TrendingDown} label="Pengeluaran" value="Rp 1,8 M" />
        <SummaryCard icon={Wallet} label="Saldo Kas" value="Rp 1,4 M" />
      </div>

      <GlassCard className="p-5 text-sm">
        Laporan keuangan disajikan per periode dan siap untuk audit.
      </GlassCard>
    </div>
  );
}
