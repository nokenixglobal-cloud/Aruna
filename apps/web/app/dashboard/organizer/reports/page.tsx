//====================================================
// D:\aruna\apps\web\app\dashboard\organizer\reports\page.tsx
//====================================================

"use client";

import { BarChart3, Download } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import QuickAction from "@/components/ui/buttons/QuickAction";

export default function OrganizerReportsPage() {
  return (
    <div className="px-2 pb-24 space-y-6">

      {/* HEADER */}
      <PageHeader
        title="Event Reports & Insights"
        subtitle="Ringkasan performa event, peserta, dan aktivitas pengunjung"
        icon={<BarChart3 size={16} />}
        gradient
        className="mt-5"
      />

      {/* SUMMARY METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard label="Total Event" value="4" />
        <SummaryCard label="Total Peserta" value="86" />
        <SummaryCard label="Tiket Terjual" value="1.240" />
        <SummaryCard label="Pengunjung Check-in" value="820" />
      </div>

      {/* EXPORT */}
      <GlassCard className="p-5 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
            Laporan Event
          </h2>
          <p className="text-xs text-gray-500">
            Unduh laporan performa event dalam format file
          </p>
        </div>

        <QuickAction label="Export Laporan" icon={Download} primary />
      </GlassCard>

      {/* DETAIL INFO */}
      <GlassCard className="p-5 space-y-4">
        <SectionTitle
          title="Analisis Aktivitas"
          subtitle="Gambaran umum performa event yang Anda kelola"
        />

        <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-2">
          <li>• Event dengan pengunjung terbanyak: <b>Papua Expo 2026</b></li>
          <li>• Kategori tenant paling aktif: <b>Kuliner</b></li>
          <li>• Waktu kunjungan tertinggi: <b>13.00 – 16.00</b></li>
          <li>• Voucher paling sering dipakai: <b>EARLYBIRD20</b></li>
        </ul>
      </GlassCard>

    </div>
  );
}
