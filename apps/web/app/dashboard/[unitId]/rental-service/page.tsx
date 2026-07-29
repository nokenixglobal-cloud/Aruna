//====================================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\rental-service\page.tsx
//=====================================================================

"use client";

import Link from "next/link";
import {
  Truck,
  Wrench,
  Boxes,
  Users,
  HardHat,
  FileText,
  Wallet,
  BarChart3,
  Settings,
  Plus,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";

export default function DashboardRentalService() {
  return (
    <div className="w-full px-4 pb-20 space-y-8">

      {/* ================= HEADER ================= */}
      <div className="pt-6">
        <h1 className="text-xl font-bold text-gray-800 dark:text-gray-200">
          Dashboard Rental Service
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Ringkasan operasional rental, layanan servis, aset, dan mitra pendukung
        </p>
      </div>

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4">
        <SummaryCard
          icon={<Truck />}
          label="Unit Rental"
          value="42"
        />
        <SummaryCard
          icon={<CheckCircle />}
          label="Siap Operasi"
          value="36"
        />
        <SummaryCard
          icon={<Wrench />}
          label="Dalam Servis"
          value="6"
        />
        <SummaryCard
          icon={<Users />}
          label="Customer Aktif"
          value="58"
        />
        <SummaryCard
          icon={<Wallet />}
          label="Pendapatan"
          value="Rp 1,2 M"
        />
        <SummaryCard
          icon={<AlertTriangle />}
          label="Perlu Tindak"
          value="3"
        />
      </div>

      {/* ================= QUICK ACCESS ================= */}
      <div
        className="
          p-5 rounded-3xl
          backdrop-blur-xl bg-white/60 dark:bg-white/5
          border border-teal-300/30 dark:border-white/10
          shadow-xl
        "
      >
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Modul Rental Service
        </h2>

        <div className="flex flex-wrap gap-3">
          <QuickAction
            href="/dashboard/bidang-usaha/rental-service/rental"
            icon={<Truck size={16} />}
            label="Rental"
            primary
          />
          <QuickAction
            href="/dashboard/bidang-usaha/rental-service/service-maintenance"
            icon={<Wrench size={16} />}
            label="Service & Maintenance"
          />
          <QuickAction
            href="/dashboard/bidang-usaha/rental-service/manajemen-aset"
            icon={<Boxes size={16} />}
            label="Manajemen Aset"
          />
          <QuickAction
            href="/dashboard/bidang-usaha/rental-service/customer"
            icon={<Users size={16} />}
            label="Customer"
          />
          <QuickAction
            href="/dashboard/bidang-usaha/rental-service/vendor-teknisi"
            icon={<HardHat size={16} />}
            label="Vendor & Teknisi"
          />
          <QuickAction
            href="/dashboard/bidang-usaha/rental-service/kontrak-dokumen"
            icon={<FileText size={16} />}
            label="Kontrak & Dokumen"
          />
          <QuickAction
            href="/dashboard/bidang-usaha/rental-service/keuangan"
            icon={<Wallet size={16} />}
            label="Keuangan"
          />
          <QuickAction
            href="/dashboard/bidang-usaha/rental-service/laporan"
            icon={<BarChart3 size={16} />}
            label="Laporan"
          />
          <QuickAction
            href="/dashboard/bidang-usaha/rental-service/pengaturan"
            icon={<Settings size={16} />}
            label="Pengaturan"
          />
        </div>
      </div>

      {/* ================= ALERT & INSIGHT ================= */}
      <div
        className="
          p-5 rounded-3xl
          backdrop-blur-xl bg-white/60 dark:bg-white/5
          border border-yellow-300/40 dark:border-yellow-500/30
          shadow-xl
        "
      >
        <h2 className="text-sm font-semibold text-yellow-700 dark:text-yellow-300 mb-3">
          Insight & Perhatian
        </h2>

        <ul className="text-sm space-y-2 text-gray-700 dark:text-gray-300">
          <li>• 2 unit rental mendekati jadwal servis berkala</li>
          <li>• 1 kontrak rental akan berakhir minggu ini</li>
          <li>• Tingkat utilisasi aset mencapai 86%</li>
        </ul>
      </div>

    </div>
  );
}

/* ========================================================================= */
/* COMPONENTS                                                                */
/* ========================================================================= */

function SummaryCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div
      className="
        p-4 rounded-2xl
        backdrop-blur-xl bg-white/60 dark:bg-white/5
        border border-teal-300/30 dark:border-white/10
        shadow-lg
      "
    >
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-teal-500/20 text-teal-600 dark:text-teal-300">
          {icon}
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
            {label}
          </p>
          <p className="text-lg font-bold text-gray-800 dark:text-gray-100">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}

function QuickAction({
  href,
  icon,
  label,
  primary = false,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  primary?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`
        inline-flex items-center gap-2
        px-4 py-2 rounded-xl text-sm font-semibold
        transition active:scale-95
        ${
          primary
            ? "bg-gradient-to-r from-teal-600 to-cyan-500 text-white shadow hover:shadow-lg"
            : "bg-white/70 dark:bg-white/10 border border-gray-300/50 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/20"
        }
      `}
    >
      {icon}
      {label}
    </Link>
  );
}
