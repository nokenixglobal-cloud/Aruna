//===================================================================
// apps\web\app\dashboard\(company)\company-profile\dokumen\page.tsx
//===================================================================


"use client";

import PageHeader from "@/components/ui/common/PageHeader";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";

import {
  FileText,
  FolderOpen,
  ShieldCheck,
  FileCheck,
  ClipboardList,
  History,
  Lock,
  File,
} from "lucide-react";

export default function DokumenPerusahaanPage() {
  return (
    <div className="px-2 pb-24 space-y-6">
      {/* =====================================================
          HEADER
      ====================================================== */}
      <PageHeader
        title="Dokumen Perusahaan"
        subtitle="Pengelolaan dokumen legal, administratif, dan operasional perusahaan"
        icon={<File size={24} />}
        gradient
        className="mt-3"
      />

      {/* =====================================================
          SNAPSHOT (SUMMARY + WARNA)
      ====================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="text-cyan-600 dark:text-cyan-400">
          <SummaryCard
            icon={FolderOpen}
            label="Total Dokumen"
            value="245 File"
          />
        </div>

        <div className="text-emerald-600 dark:text-emerald-400">
          <SummaryCard
            icon={ShieldCheck}
            label="Dokumen Legal"
            value="Lengkap"
          />
        </div>

        <div className="text-teal-600 dark:text-teal-400">
          <SummaryCard
            icon={FileText}
            label="Template Dokumen"
            value="Aktif"
          />
        </div>

        <div className="text-violet-600 dark:text-violet-400">
          <SummaryCard
            icon={Lock}
            label="Keamanan"
            value="Terkontrol"
          />
        </div>
      </div>

      {/* =====================================================
          NAVIGATOR UTAMA
      ====================================================== */}
      <div className="grid grid-cols-1 gap-6">
        <InteractiveCard
          href="/dashboard/company-profile/dokumen/legal"
          title="Dokumen Legal"
          description="Akta, perizinan, kontrak, dan dokumen hukum perusahaan."
          icon={<ShieldCheck className="text-teal-500" size={22} />}
        />

        <InteractiveCard
          href="/dashboard/company-profile/dokumen/administratif"
          title="Dokumen Administratif"
          description="Surat internal, laporan, dan arsip administrasi."
          icon={<ClipboardList className="text-cyan-500" size={22} />}
        />

        <InteractiveCard
          href="/dashboard/company-profile/dokumen/operasional"
          title="Dokumen Operasional"
          description="SOP, panduan kerja, dan dokumen operasional."
          icon={<FileCheck className="text-emerald-500" size={22} />}
        />

        <InteractiveCard
          href="/dashboard/company-profile/dokumen/template"
          title="Template Dokumen Sistem"
          description="Template invoice, surat, kontrak, dan dokumen sistem."
          icon={<FileText className="text-violet-500" size={22} />}
        />

        <InteractiveCard
          href="/dashboard/company-profile/dokumen/histori"
          title="Histori & Audit Dokumen"
          description="Riwayat perubahan, akses, dan aktivitas dokumen."
          icon={<History className="text-amber-500" size={22} />}
        />
      </div>
    </div>
  );
}
