//==============================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\finance\page.tsx
//===============================================================

"use client";

import {
  Wallet,
  PiggyBank,
  CreditCard,
  ArrowDownUp,
  Landmark,
  ShieldAlert,
  Users,
  FileText,
  Settings,
  CalendarClock,
  BarChart3,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import StatCard from "@/components/ui/cards/StatCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";
import LineChartSoft from "@/components/ui/charts/LineChartSoft";
import KeyValueRow from "@/components/ui/common/KeyValueRow";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function DashboardFinance() {
  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Finance Dashboard"
        subtitle="Koperasi Simpan Pinjam • Monitoring • Kesehatan Keuangan"
        icon={<BarChart3 size={24} />}
        gradient
        className="mt-3"
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <SummaryCard icon={Wallet} label="Total Aset" value="Rp 8,4 M" accent="indigo" />
        <SummaryCard icon={PiggyBank} label="Total Simpanan" value="Rp 5,1 M" accent="emerald" />
        <SummaryCard icon={CreditCard} label="Pinjaman Aktif" value="Rp 3,2 M" accent="amber" />
        <SummaryCard icon={ArrowDownUp} label="Angsuran Berjalan" value="Rp 420 Jt" accent="cyan" />
        <SummaryCard icon={Landmark} label="Kas & Bank" value="Rp 1,9 M" accent="blue" />
        <SummaryCard icon={ShieldAlert} label="NPL" value="2,1 %" accent="red" />
      </div>

      {/* ================= QUICK MODULE ================= */}
      <GlassCard>
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Modul Finance
        </h2>

        <div className="flex flex-wrap gap-3">
          <QuickAction href="/dashboard/finance/anggota" icon={Users} label="Anggota" />
          <QuickAction href="/dashboard/finance/simpanan" icon={PiggyBank} label="Simpanan" />
          <QuickAction href="/dashboard/finance/pinjaman" icon={CreditCard} label="Pinjaman" />
          <QuickAction href="/dashboard/finance/angsuran" icon={CalendarClock} label="Angsuran" />
          <QuickAction href="/dashboard/finance/kas-bank" icon={Landmark} label="Kas & Bank" />
          <QuickAction href="/dashboard/finance/pengawasan" icon={ShieldAlert} label="Pengawasan" />
          <QuickAction href="/dashboard/finance/dokumen" icon={FileText} label="Dokumen" />
          <QuickAction href="/dashboard/finance/pengaturan" icon={Settings} label="Pengaturan Finance" />
        </div>
      </GlassCard>

      {/* ================= HEALTH & INSIGHT ================= */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">

        <GlassCard className="xl:col-span-2">
          <h2 className="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">
            Tren Simpanan & Pinjaman
          </h2>
          <LineChartSoft />
        </GlassCard>

        <GlassCard>
          <h2 className="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">
            Insight Keuangan
          </h2>

          <div className="space-y-2">
            <KeyValueRow label="Rasio Likuiditas" value="Aman" />
            <KeyValueRow label="Pertumbuhan Simpanan" value="+7,2%" />
            <KeyValueRow label="Pinjaman Bermasalah" value="2,1%" />
            <KeyValueRow label="SHU Berjalan" value="Rp 860 Jt" />
          </div>
        </GlassCard>
      </div>

      {/* ================= STATUS / EMPTY ================= */}
      <GlassCard className="border-dashed">
        <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
            Belum ada aktivitas audit bulan ini
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md">
            Lakukan monitoring dan audit internal untuk menjaga kesehatan koperasi.
          </p>
        </div>
      </GlassCard>
    </div>
  );
}
