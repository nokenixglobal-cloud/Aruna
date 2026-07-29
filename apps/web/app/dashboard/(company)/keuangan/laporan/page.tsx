//=============================================================================
// D:\aruna\apps\web\app\dashboard\keuangan\laporan-keuangan\page.tsx
//=============================================================================

"use client";

import { useEffect, useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  FileBarChart2,
  BugPlayIcon,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import RevenueChart from "@/components/ui/charts/RevenueChart";
import EmptyState from "@/components/ui/common/EmptyState";

/* ================= TYPES ================= */
type Summary = {
  pendapatan: number;
  beban: number;
  laba: number;
  kas: number;
};

export default function LaporanKeuanganPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH (DUMMY SUMMARY) ================= */
  useEffect(() => {
    // nanti diganti endpoint /keuangan/laporan
    setSummary({
      pendapatan: 45000000,
      beban: 32000000,
      laba: 13000000,
      kas: 28000000,
    });
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="px-4 py-10 text-sm text-gray-500 dark:text-slate-400">
        Memuat laporan keuangan...
      </div>
    );
  }

  if (!summary) {
    return (
      <EmptyState
        title="Laporan belum tersedia"
        description="Data keuangan belum lengkap untuk ditampilkan."
      />
    );
  }

  return (
    <div className="px-2 pb-24 space-y-6">
      {/* HEADER */}
      <PageHeader
        title="Laporan Keuangan"
        subtitle="Ringkasan keuangan perusahaan"
        icon={<BugPlayIcon size={24} />}
        className="mt-8"          
      />

      {/* STAT UTAMA */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          title="Pendapatan"
          value={`Rp ${summary.pendapatan.toLocaleString("id-ID")}`}
          icon={TrendingUp}
          color="green"
        />
        <StatCard
          title="Beban"
          value={`Rp ${summary.beban.toLocaleString("id-ID")}`}
          icon={TrendingDown}
          color="red"
        />
        <StatCard
          title="Laba Bersih"
          value={`Rp ${summary.laba.toLocaleString("id-ID")}`}
          icon={FileBarChart2}
          color={summary.laba >= 0 ? "blue" : "red"}
        />
        <StatCard
          title="Saldo Kas"
          value={`Rp ${summary.kas.toLocaleString("id-ID")}`}
          icon={Wallet}
          color="purple"
        />
      </div>

      {/* GRAFIK */}
      <GlassCard className="space-y-4">
        <h3 className="font-bold text-lg">
          Tren Keuangan
        </h3>
        <RevenueChart />
      </GlassCard>

      {/* LAPORAN SINGKAT */}
      <GlassCard className="space-y-2">
        <h3 className="font-bold text-lg">
          Ringkasan Eksekutif
        </h3>
        <p className="text-sm text-gray-600 dark:text-slate-400">
          Pada periode berjalan, perusahaan mencatat pendapatan sebesar{" "}
          <strong>
            Rp {summary.pendapatan.toLocaleString("id-ID")}
          </strong>{" "}
          dengan total beban{" "}
          <strong>
            Rp {summary.beban.toLocaleString("id-ID")}
          </strong>
          , sehingga menghasilkan laba bersih{" "}
          <strong>
            Rp {summary.laba.toLocaleString("id-ID")}
          </strong>
          . Saldo kas akhir periode tercatat sebesar{" "}
          <strong>
            Rp {summary.kas.toLocaleString("id-ID")}
          </strong>.
        </p>
      </GlassCard>
    </div>
  );
}
