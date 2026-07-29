//====================================================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\rental-service\manajemen-aset\page.tsx
//====================================================================================

"use client";

import ActionButton from "@/components/ui/buttons/ActionButton";
import {
  Boxes,
  CheckCircle,
  Wrench,
  AlertTriangle,
  Trash2,
  Plus,
} from "lucide-react";

/* ========================================================================= */
/* PAGE                                                                      */
/* ========================================================================= */

export default function ManajemenAsetPage() {
  return (
    <div className="px-4 pb-20 space-y-8">

      {/* ================= HEADER ================= */}
      <header className="pt-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800 dark:text-gray-200">
            Manajemen Aset
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Aset unit usaha rental service
          </p>
        </div>

        <ActionButton variant="primary">
          <Plus size={16} />
          Tambah Aset
        </ActionButton>
      </header>

      {/* ================= SUMMARY KPI ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-4">
        <SummaryCard
          icon={<Boxes />}
          label="Total Aset"
          value="42"
        />
        <SummaryCard
          icon={<CheckCircle />}
          label="Aset Aktif"
          value="36"
        />
        <SummaryCard
          icon={<Wrench />}
          label="Dalam Perawatan"
          value="4"
        />
        <SummaryCard
          icon={<AlertTriangle />}
          label="Perlu Perhatian"
          value="1"
        />
        <SummaryCard
          icon={<Trash2 />}
          label="Siap Disposal"
          value="1"
        />
      </div>

      {/* ================= QUICK ACTION ================= */}
      <SectionCard>
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Aksi Cepat
        </h2>

        <div className="flex flex-wrap gap-3">
          <ActionButton>
            Lihat Semua Aset
          </ActionButton>
          <ActionButton>
            Jadwalkan Perawatan
          </ActionButton>
          <ActionButton>
            Mutasi Aset
          </ActionButton>
          <ActionButton variant="danger">
            Disposal Aset
          </ActionButton>
        </div>
      </SectionCard>

      {/* ================= DATA SECTION ================= */}
      <SectionCard>
        <EmptyState text="Belum ada aset terdaftar." />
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
