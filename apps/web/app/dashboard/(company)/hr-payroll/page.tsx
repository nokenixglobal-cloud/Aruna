//========================================================
// apps\web\app\dashboard\(company)\hr-payroll\page.tsx
//========================================================

"use client";

import {
  Users,
  Briefcase,
  CalendarCheck,
  Wallet,
  ShieldCheck,
  FileText,
  TrendingUp,
  AlertTriangle,
  Plus,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";

export default function DashboardHRPayroll() {
  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="HR & Payroll"
        subtitle="Manajemen SDM, absensi, penggajian, dan kepatuhan ketenagakerjaan"
        icon={<Users size={24} />}
        gradient
        className="mt-3"
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        <SummaryCard icon={Users} label="Total Karyawan" value="86" />
        <SummaryCard icon={Briefcase} label="Karyawan Aktif" value="81" />
        <SummaryCard icon={CalendarCheck} label="Hadir Bulan Ini" value="92%" />
        <SummaryCard icon={Wallet} label="Total Payroll" value="Rp 1,8 M" />
        <SummaryCard icon={ShieldCheck} label="BPJS Aktif" value="78" />
        <SummaryCard icon={TrendingUp} label="Produktivitas" value="+8%" />
      </div>

      {/* ================= QUICK ACTION ================= */}
      <GlassCard className="p-5">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Aksi Cepat
        </h2>

        <div className="flex flex-wrap gap-3">
          <QuickAction
            href="/dashboard/hr-payroll/manpower/tambah"
            icon={Plus}
            label="Tambah Karyawan"
          />
          <QuickAction
            href="/dashboard/hr-payroll/manpower"
            icon={Users}
            label="Man Power"
          />
          <QuickAction
            href="/dashboard/hr-payroll/absensi-cuti"
            icon={CalendarCheck}
            label="Absensi & Cuti"
          />
          <QuickAction
            href="/dashboard/hr-payroll/payroll-gaji"
            icon={Wallet}
            label="Payroll & Gaji"
          />
          <QuickAction
            href="/dashboard/hr-payroll/laporan-hr"
            icon={FileText}
            label="Laporan HR"
          />
        </div>
      </GlassCard>

      {/* ================= ALERT & INSIGHT ================= */}
      <GlassCard className="p-5 border border-yellow-300/40 dark:border-yellow-500/30">
        <h2 className="text-sm font-semibold text-yellow-700 dark:text-yellow-300 mb-3 flex items-center gap-2">
          <AlertTriangle size={16} />
          Perhatian & Insight
        </h2>

        <ul className="text-sm space-y-2 text-gray-700 dark:text-gray-300">
          <li>• 5 kontrak karyawan akan berakhir dalam 30 hari</li>
          <li>• 3 karyawan belum terdaftar BPJS Ketenagakerjaan</li>
          <li>• Keterlambatan meningkat 4% dibanding bulan lalu</li>
        </ul>
      </GlassCard>

      {/* ================= NAVIGATOR SUBMENU ================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        <QuickAction
          href="/dashboard/hr-payroll/jabatan-struktur"
          icon={Briefcase}
          label="Jabatan & Struktur"
        />

        <QuickAction
          href="/dashboard/hr-payroll/bpjs-asuransi"
          icon={ShieldCheck}
          label="BPJS & Asuransi"
        />

        <QuickAction
          href="/dashboard/hr-payroll/pajak-pph21"
          icon={FileText}
          label="Pajak PPh 21"
        />

        <QuickAction
          href="/dashboard/hr-payroll/kontrak-dokumen"
          icon={FileText}
          label="Kontrak & Dokumen"
        />

        <QuickAction
          href="/dashboard/hr-payroll/pengaturan"
          icon={Users}
          label="Pengaturan"
        />

      </div>
    </div>
  );
}
