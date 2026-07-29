//===========================================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\rental-service\rental\page.tsx
//============================================================================

"use client";

import ActionButton from "@/components/ui/buttons/ActionButton";
import {
  Truck,
  CheckCircle,
  Clock,
  AlertTriangle,
  Calendar,
  FileText,
  Plus,
  Wrench,
} from "lucide-react";

/* ========================================================================= */
/* PAGE                                                                      */
/* ========================================================================= */

export default function RentalPage() {
  return (
    <div className="px-4 pb-20 space-y-8">

      {/* ================= HEADER ================= */}
      <header className="pt-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800 dark:text-gray-200">
            Rental
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Data unit rental, status sewa, ketersediaan, dan kontrak aktif
          </p>
        </div>

        <ActionButton variant="primary">
          <Plus size={16} />
          Tambah Rental
        </ActionButton>
      </header>

      {/* ================= KPI RENTAL ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4">
        <SummaryCard
          icon={<Truck />}
          label="Total Unit"
          value="42"
        />
        <SummaryCard
          icon={<CheckCircle />}
          label="Tersedia"
          value="28"
        />
        <SummaryCard
          icon={<Clock />}
          label="Disewa"
          value="11"
        />
        <SummaryCard
          icon={<Wrench />}
          label="Maintenance"
          value="2"
        />
        <SummaryCard
          icon={<AlertTriangle />}
          label="Overdue"
          value="1"
        />
        <SummaryCard
          icon={<FileText />}
          label="Kontrak Aktif"
          value="18"
        />
      </div>

      {/* ================= QUICK ACTION ================= */}
      <SectionCard>
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Aksi Cepat Rental
        </h2>

        <div className="flex flex-wrap gap-3">
          <ActionButton>
            Semua Unit
          </ActionButton>
          <ActionButton>
            Unit Tersedia
          </ActionButton>
          <ActionButton>
            Sedang Disewa
          </ActionButton>
          <ActionButton>
            Jadwal Pengembalian
          </ActionButton>
          <ActionButton>
            Kontrak Rental
          </ActionButton>
          <ActionButton variant="danger">
            Rental Bermasalah
          </ActionButton>
        </div>
      </SectionCard>

      {/* ================= DATA RENTAL ================= */}
      <SectionCard>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            Daftar Unit Rental
          </h2>

          <div className="flex gap-2">
            <ActionButton>
              Filter
            </ActionButton>
            <ActionButton>
              Export
            </ActionButton>
          </div>
        </div>

        <EmptyState text="Belum ada data unit rental yang ditampilkan." />
      </SectionCard>

      {/* ================= REMINDER ================= */}
      <SectionCard>
        <h2 className="text-sm font-semibold text-yellow-700 dark:text-yellow-300 mb-3">
          Pengingat & Risiko
        </h2>

        <ul className="text-sm space-y-2 text-gray-700 dark:text-gray-300">
          <li>• 1 unit rental melewati jadwal pengembalian</li>
          <li>• 2 unit masuk jadwal maintenance minggu ini</li>
          <li>• 3 kontrak rental akan berakhir dalam 7 hari</li>
        </ul>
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
