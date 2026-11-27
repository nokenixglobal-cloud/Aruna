//===================================================
// apps\web\app\dashboard\(company)\employee\page.tsx
//===================================================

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
/* EMPLOYEE QUICK MENU                                                       */
/* ========================================================================= */

const EMPLOYEE_MENU = [
  {
    label: "Absensi",
    href: "/dashboard/employee/attendance",
    icon: Clock,
  },
  {
    label: "Pengajuan",
    href: "/dashboard/employee/requests",
    icon: FileText,
  },
  {
    label: "Jadwal Shift",
    href: "/dashboard/employee/schedule",
    icon: CalendarDays,
  },
  {
    label: "Riwayat",
    href: "/dashboard/employee/history",
    icon: Activity,
  },
  {
    label: "Laporan Kerja",
    href: "/dashboard/employee/report",
    icon: FileText,
  },
];

/* ========================================================================= */
/* COMPONENT                                                                 */
/* ========================================================================= */

export default function EmployeeDashboard() {
  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
        text-[var(--fg)]
      "
    >
      {/* =================================================================
          HEADER
      ================================================================== */}

      <PageHeader
         className="mt-6"
      />

      {/* =================================================================
          STATUS UTAMA
      ================================================================== */}

      <div
        className="
          grid
          grid-cols-1
          gap-6
          sm:grid-cols-2
          lg:grid-cols-5
        "
      >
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

      {/* =================================================================
          QUICK ACTION
      ================================================================== */}

      <GlassCard
        className="
          space-y-4
          p-6
        "
      >
        <div>
          <h2
            className="
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            Akses Cepat
          </h2>

          <p
            className="
              mt-1
              text-[10px]
              text-[var(--text-soft)]
            "
          >
            Akses aktivitas kerja Anda dengan cepat.
          </p>
        </div>

        <div
          className="
            flex
            flex-wrap
            gap-3
          "
        >
          {EMPLOYEE_MENU.map(
            (
              menu,
              index,
            ) => (
              <QuickAction
                key={menu.href}
                href={menu.href}
                icon={menu.icon}
                label={menu.label}
                variant={
                  index === 0
                    ? "primary"
                    : "secondary"
                }
              />
            ),
          )}
        </div>
      </GlassCard>

      {/* =================================================================
          ANALYTICS
      ================================================================== */}

      <div
        className="
          grid
          grid-cols-1
          gap-6
          lg:grid-cols-4
        "
      >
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

      {/* =================================================================
          GRAFIK AKTIVITAS
      ================================================================== */}

      <GlassCard
        className="
          space-y-4
          p-6
        "
      >
        <div>
          <h3
            className="
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            Grafik Kehadiran Mingguan
          </h3>

          <p
            className="
              mt-1
              text-[10px]
              text-[var(--text-soft)]
            "
          >
            Ringkasan jam kerja selama minggu berjalan.
          </p>
        </div>

        <LineChartSoft
          data={[
            {
              name: "Sen",
              value: 8,
            },
            {
              name: "Sel",
              value: 8,
            },
            {
              name: "Rab",
              value: 7,
            },
            {
              name: "Kam",
              value: 8,
            },
            {
              name: "Jum",
              value: 6,
            },
          ]}
          dataKey="value"
          xKey="name"
        />
      </GlassCard>

      {/* =================================================================
          FOOTER INFO
      ================================================================== */}

      <GlassCard
        className="
          border-[var(--border-soft)]
          p-5
        "
      >
        <div
          className="
            flex
            items-start
            gap-3
            text-sm
            text-[var(--text-soft)]
          "
        >
          <div
            className="
              flex
              h-8
              w-8
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--primary)]
            "
          >
            <User size={14} />
          </div>

          <p className="leading-6">
            Dashboard ini menampilkan ringkasan performa kerja
            dan aktivitas pribadi Anda.
          </p>
        </div>
      </GlassCard>
    </div>
  );
}