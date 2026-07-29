//=============================================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\jasa-produksi\laporan\page.tsx
//=============================================================================
"use client";

import { TrendingUp, Package, CreditCard, Users } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";

export default function LaporanPage() {
  return (
    <div className="px-4 pb-24 space-y-6">
      <PageHeader
        title="Laporan"
        subtitle="Ringkasan kinerja & keuangan Jasa Produksi"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard
          title="Total Penjualan"
          value="Rp 125.000.000"
          change="+12% bulan ini"
          color="text-teal-600"
        />
        <StatCard
          title="Total Pesanan"
          value="87"
          change="+8 pesanan"
          color="text-indigo-600"
        />
        <StatCard
          title="Customer Aktif"
          value="43"
          change="+5 customer"
          color="text-green-600"
        />
        <StatCard
          title="Profit Bersih"
          value="Rp 38.500.000"
          change="+15%"
          color="text-emerald-600"
        />
      </div>

      <GlassCard>
        <div className="text-sm text-gray-500">
          🔜 Grafik penjualan, laporan HPP, dan export PDF/Excel akan ditempatkan di sini.
        </div>
      </GlassCard>
    </div>
  );
}
