//=====================================================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\rental-service\kontrak-dokumen\page.tsx
//=====================================================================================

"use client";

import ActionButton from "@/components/ui/buttons/ActionButton";
import {
  FileText,
  FolderOpen,
  CheckCircle,
  Clock,
  AlertTriangle,
  Upload,
  Plus,
} from "lucide-react";

/* ========================================================================= */
/* PAGE                                                                      */
/* ========================================================================= */

export default function KontrakDokumenPage() {
  return (
    <div className="px-4 pb-20 space-y-8">

      {/* ================= HEADER ================= */}
      <header className="pt-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800 dark:text-gray-200">
            Kontrak & Dokumen
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Kontrak rental, dokumen legal, dan arsip operasional unit usaha
          </p>
        </div>

        <ActionButton variant="primary">
          <Upload size={16} />
          Upload Dokumen
        </ActionButton>
      </header>

      {/* ================= SUMMARY KPI ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-4">
        <SummaryCard
          icon={<FileText />}
          label="Total Dokumen"
          value="64"
        />
        <SummaryCard
          icon={<FolderOpen />}
          label="Kontrak Rental"
          value="31"
        />
        <SummaryCard
          icon={<CheckCircle />}
          label="Kontrak Aktif"
          value="24"
        />
        <SummaryCard
          icon={<Clock />}
          label="Segera Berakhir"
          value="5"
        />
        <SummaryCard
          icon={<AlertTriangle />}
          label="Perlu Review"
          value="3"
        />
      </div>

      {/* ================= QUICK ACTION ================= */}
      <SectionCard>
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Aksi Kontrak & Dokumen
        </h2>

        <div className="flex flex-wrap gap-3">
          <ActionButton>
            Semua Dokumen
          </ActionButton>
          <ActionButton>
            Kontrak Aktif
          </ActionButton>
          <ActionButton>
            Kontrak Berakhir
          </ActionButton>
          <ActionButton>
            Arsip Dokumen
          </ActionButton>
          <ActionButton variant="danger">
            Dokumen Bermasalah
          </ActionButton>
        </div>
      </SectionCard>

      {/* ================= DATA SECTION ================= */}
      <SectionCard>
        <EmptyState text="Belum ada kontrak atau dokumen yang diunggah." />
      </SectionCard>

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

function SectionCard({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="
        p-6 rounded-3xl
        bg-white/60 dark:bg-white/5
        backdrop-blur-xl
        border border-gray-200/50 dark:border-white/10
        shadow-xl
      "
    >
      {children}
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <p className="text-sm text-gray-500 dark:text-gray-400">
      {text}
    </p>
  );
}
