//=================================================
// apps\web\app\dashboard\(company)\reports\page.tsx
//=================================================

"use client";

import {
  BarChart3,
  Wallet,
  Receipt,
  Warehouse,
  Users,
  ShieldCheck,
  AlertTriangle,
  FileText,
  Activity,
} from "lucide-react";

import SummaryCard from "@/components/ui/cards/SummaryCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";

export default function DashboardLaporanGlobal() {
  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Laporan"
        subtitle="Ringkasan global keuangan, aset, operasional, SDM, dan audit perusahaan"
        icon={<BarChart3 size={24} />}
        gradient
        className="mt-3"
      />

      {/* ================= SUMMARY CARDS ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <SummaryCard
          icon={Wallet}
          label="Keuangan"
          value="Stabil"
        />
        <SummaryCard
          icon={Receipt}
          label="Pajak"
          value="Terkontrol"
        />
        <SummaryCard
          icon={Warehouse}
          label="Aset"
          value="128"
        />
        <SummaryCard
          icon={Users}
          label="SDM"
          value="25"
        />
        <SummaryCard
          icon={Activity}
          label="Operasional"
          value="Normal"
        />
        <SummaryCard
          icon={ShieldCheck}
          label="Audit"
          value="Aman"
        />
      </div>

      {/* ================= QUICK ACTION ================= */}
      <GlassCard className="p-5">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Aksi Cepat Laporan
        </h2>

        <div className="flex flex-wrap gap-3">
          <QuickAction
            href="/dashboard/laporan/ringkasan"
            icon={BarChart3}
            label="Ringkasan"
            variant="primary"
          />
          <QuickAction
            href="/dashboard/laporan/keuangan"
            icon={Wallet}
            label="Keuangan"
          />
          <QuickAction
            href="/dashboard/laporan/pajak"
            icon={Receipt}
            label="Pajak"
          />
          <QuickAction
            href="/dashboard/laporan/aset-fasilitas"
            icon={Warehouse}
            label="Aset"
          />
          <QuickAction
            href="/dashboard/laporan/sdm"
            icon={Users}
            label="SDM"
          />
          <QuickAction
            href="/dashboard/laporan/audit-aktivitas"
            icon={ShieldCheck}
            label="Audit"
          />
        </div>
      </GlassCard>

      {/* ================= ALERT & REMINDER ================= */}
      <GlassCard className="p-5 border border-yellow-300/40 dark:border-yellow-500/30">
        <h2 className="text-sm font-semibold text-yellow-700 dark:text-yellow-300 mb-3 flex items-center gap-2">
          <AlertTriangle size={16} /> Perhatian & Pengingat
        </h2>

        <ul className="text-sm space-y-2 text-gray-700 dark:text-gray-300">
          <li>• Laporan keuangan bulan berjalan belum dikunci</li>
          <li>• 2 aset perlu review depresiasi</li>
          <li>• Audit internal dijadwalkan minggu ini</li>
        </ul>
      </GlassCard>

      {/* ================= INFO FOOTER ================= */}
      <GlassCard className="p-5">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <FileText size={14} />
          Semua laporan disusun berdasarkan data real-time dan histori sistem.
        </div>
      </GlassCard>

    </div>
  );
}
