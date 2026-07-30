//=====================================================================
// apps\web\app\dashboard\(company)\keuangan\pemasukan\analitik\page.tsx
//=====================================================================

"use client";

import PageHeader from "@/components/ui/common/PageHeader";
import StatCard from "@/components/ui/cards/StatCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import { TrendingUp, Wallet, Users } from "lucide-react";

export default function AnalitikPemasukan() {
  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Analitik Pemasukan"
        subtitle="Analisis performa pemasukan perusahaan"
        className="mt-8"
      />

      <div className="grid md:grid-cols-3 gap-4">
        <StatCard title="Total Tahun Ini" value="Rp 1.250.000.000" icon={<TrendingUp size={18} />} variant="success" />
        <StatCard title="Akun Tertinggi" value="Bank Mandiri" icon={<Wallet size={18} />} color="blue" />
        <StatCard title="Customer Terbesar" value="PT Sumber Jaya" icon={<Users size={18} />} color="purple" />
      </div>

      <GlassCard>
        Grafik pemasukan per bulan
      </GlassCard>

      <GlassCard>
        Distribusi pemasukan per kategori
      </GlassCard>
    </div>
  );
}
