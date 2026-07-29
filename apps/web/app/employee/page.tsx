//========================================
// D:\aruna\apps\web\app\employee\page.tsx
//========================================

"use client";

import {
  User,
  Clock,
  CalendarDays,
  FileText,
  Sparkles,
  Activity,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import StatCard from "@/components/ui/cards/StatCard";
import LineChartSoft from "@/components/ui/charts/LineChartSoft";

/* ========================================================================= */
/* QUICK MENU                                                                */
/* ========================================================================= */

const EMPLOYEE_MENU = [
  {
    label: "Absensi",
    desc: "Lakukan absensi masuk & pulang hari ini",
    href: "/employee/attendance",
    icon: Clock,
  },
  {
    label: "Pengajuan",
    desc: "Ajukan cuti, izin, atau lembur",
    href: "/employee/request",
    icon: FileText,
  },
  {
    label: "Jadwal Shift",
    desc: "Lihat jadwal kerja dan perubahan shift",
    href: "/employee/schedule",
    icon: CalendarDays,
  },
  {
    label: "Riwayat",
    desc: "Riwayat absensi & pengajuan",
    href: "/employee/history",
    icon: Activity,
  },
  {
    label: "Laporan Kerja",
    desc: "Buat & lihat laporan progres pekerjaan",
    href: "/employee/report",
    icon: FileText,
  },  
];

/* ========================================================================= */
/* COMPONENT                                                                 */
/* ========================================================================= */

export default function EmployeeDashboard() {
  return (
    <div className="px-8 pb-24 space-y-8">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Dashboard Karyawan"
        subtitle="Ringkasan performa & aktivitas kerja Anda"
        icon={<User size={22} />}
        gradient
        className="mt-3"
      />

      {/* ================= STATUS UTAMA ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
        <SummaryCard
          icon={Clock}
          label="Status Hari Ini"
          value="Belum Absen"
        />
        <SummaryCard
          icon={CalendarDays}
          label="Shift"
          value="08:00 - 17:00"
        />
        <SummaryCard
          icon={Activity}
          label="Lembur Disetujui"
          value="0 Jam"
        />
        <SummaryCard
          icon={Sparkles}
          label="Sisa Cuti"
          value="10 Hari"
        />
        <SummaryCard
          icon={FileText}
          label="Laporan Minggu Ini"
          value="3 Laporan"
        />        
      </div>

      {/* ================= QUICK ACTION ================= */}
      <GlassCard className="p-6 space-y-4">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          Akses Cepat
        </h2>

        <div className="flex flex-wrap gap-3">
          {EMPLOYEE_MENU.map((m, i) => (
            <QuickAction
              key={m.href}
              href={m.href}
              icon={m.icon}
              label={m.label}
              variant={i === 0 ? "primary" : "secondary"}
            />
          ))}
        </div>
      </GlassCard>

      {/* ================= ANALYTICS ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <StatCard
          title="Kehadiran Bulan Ini"
          value="96%"
          note="Tingkat kehadiran sangat baik"
        />

        <StatCard
          title="Total Jam Kerja"
          value="168 Jam"
          note="Akumulasi bulan berjalan"
        />

        <StatCard
          title="Pengajuan Aktif"
          value="1"
          note="Menunggu persetujuan atasan"
        />
        <StatCard
          title="Total Laporan Bulan Ini"
          value="12"
          note="Progres pekerjaan tercatat"
        />        
      </div>

      {/* ================= GRAFIK AKTIVITAS ================= */}
      <GlassCard className="p-6 space-y-4">
        <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
          Grafik Kehadiran Mingguan
        </h3>

        <LineChartSoft
          data={[
            { name: "Sen", value: 8 },
            { name: "Sel", value: 8 },
            { name: "Rab", value: 7 },
            { name: "Kam", value: 8 },
            { name: "Jum", value: 6 },
          ]}
          dataKey="value"
          xKey="name"
        />
      </GlassCard>

      {/* ================= FOOTER INFO ================= */}
      <GlassCard className="p-5">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <User size={14} />
          Dashboard ini menampilkan ringkasan performa kerja dan aktivitas pribadi Anda.
        </div>
      </GlassCard>

    </div>
  );
}