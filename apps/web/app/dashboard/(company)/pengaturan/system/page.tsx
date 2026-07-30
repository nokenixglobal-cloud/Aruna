//===========================================================
// apps\web\app\dashboard\(company)\pengaturan\system\page.tsx
//===========================================================

"use client";

import Link from "next/link";
import React from "react";
import {
  Settings,
  Palette,
  FileText,
  Hash,
  CalendarRange,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";

export default function SistemSettingsPage() {
  return (
    <div className="px-2 pb-24 space-y-6">
      {/* HEADER */}
      <PageHeader
        title="Pengaturan Sistem"
        subtitle="Kelola konfigurasi inti dan aturan global sistem"
        icon={<Settings size={24} />}
        className="mt-8" 
      />

      {/* GRID MENU */}
      <div className="grid grid-cols-3 gap-6 mt-6 w-full">
        {/* SISTEM */}
        <MenuCard
          title="Pengaturan Sistem"
          desc="Timezone, bahasa, format tanggal, tema tampilan, dan mode maintenance."
          icon={<Settings size={22} />}
          iconColor="text-teal-500"
          link="/dashboard/pengaturan/system/edit"
        />

        {/* BRANDING */}
        <MenuCard
          title="Branding Sistem"
          desc="Logo, warna identitas, favicon, dan gaya visual aplikasi."
          icon={<Palette size={22} />}
          iconColor="text-cyan-500"
          link="/dashboard/pengaturan/system/branding"
        />

        {/* TEMPLATE DOKUMEN */}
        <MenuCard
          title="Template Dokumen"
          desc="Template invoice, kwitansi, PO/DO, BAST, kontrak, dan dokumen penting lainnya."
          icon={<FileText size={22} />}
          iconColor="text-blue-500"
          link="/dashboard/pengaturan/system/templates"
        />

        {/* FORMAT ANGKA */}
        <MenuCard
          title="Format Angka & Mata Uang"
          desc="Pengaturan pemisah ribuan, desimal, jumlah digit, format mata uang, dan persen."
          icon={<Hash size={22} />}
          iconColor="text-purple-500"
          link="/dashboard/pengaturan/system/format"
        />

        {/* ===========================
            PERIODE AKUNTANSI (BARU)
            =========================== */}
        <MenuCard
          title="Periode Akuntansi"
          desc="Kelola periode akuntansi, buka/tutup buku, dan kontrol aktivitas keuangan per periode."
          icon={<CalendarRange size={22} />}
          iconColor="text-amber-500"
          link="/dashboard/pengaturan/system/periode"
        />
      </div>
    </div>
  );
}

/* =========================================================
   MENU CARD — REUSABLE & AMAN
   ========================================================= */
function MenuCard({
  title,
  desc,
  icon,
  iconColor,
  titleColor = "text-gray-800 dark:text-gray-100",
  link,
}: {
  title: string;
  desc: string;
  icon: React.ReactNode;
  iconColor: string;
  titleColor?: string;
  link: string;
}) {
  return (
    <Link href={link}>
      <div
        className="
          p-6 rounded-2xl shadow-xl
          backdrop-blur-lg bg-white/70 dark:bg-white/5
          border border-gray-200/50 dark:border-white/10
          hover:bg-white/90 dark:hover:bg-white/10
          transition block
        "
      >
        <div className="flex items-center gap-3 mb-3">
          <span className={iconColor}>{icon}</span>
          <h2 className={`text-lg font-semibold ${titleColor}`}>
            {title}
          </h2>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-400">
          {desc}
        </p>
      </div>
    </Link>
  );
}
