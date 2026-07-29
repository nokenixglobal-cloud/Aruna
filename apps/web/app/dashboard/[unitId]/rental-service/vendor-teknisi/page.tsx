//===================================================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\rental-service\vendor-teknisi\page.tsx
//====================================================================================

"use client";

import ActionButton from "@/components/ui/buttons/ActionButton";
import {
  HardHat,
  Users,
  CheckCircle,
  Clock,
  AlertTriangle,
  Wrench,
  Wallet,
  Star,
  Plus,
} from "lucide-react";

/* ========================================================================= */
/* PAGE                                                                      */
/* ========================================================================= */

export default function VendorTeknisiPage() {
  return (
    <div className="px-4 pb-20 space-y-8">

      {/* ================= HEADER ================= */}
      <header className="pt-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800 dark:text-gray-200">
            Vendor & Teknisi
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Mitra servis, teknisi, ketersediaan, dan performa pekerjaan
          </p>
        </div>

        <ActionButton variant="primary">
          <Plus size={16} />
          Tambah Vendor / Teknisi
        </ActionButton>
      </header>

      {/* ================= SUMMARY KPI ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4">
        <SummaryCard
          icon={<Users />}
          label="Total Mitra"
          value="24"
        />
        <SummaryCard
          icon={<HardHat />}
          label="Teknisi Aktif"
          value="18"
        />
        <SummaryCard
          icon={<CheckCircle />}
          label="Siap Tugas"
          value="14"
        />
        <SummaryCard
          icon={<Clock />}
          label="Sedang Bertugas"
          value="4"
        />
        <SummaryCard
          icon={<AlertTriangle />}
          label="Perlu Evaluasi"
          value="2"
        />
        <SummaryCard
          icon={<Wallet />}
          label="Biaya Bulan Ini"
          value="Rp 120 Jt"
        />
      </div>

      {/* ================= QUICK ACTION ================= */}
      <SectionCard>
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Aksi Vendor & Teknisi
        </h2>

        <div className="flex flex-wrap gap-3">
          <ActionButton>
            Semua Mitra
          </ActionButton>
          <ActionButton>
            Teknisi Aktif
          </ActionButton>
          <ActionButton>
            Jadwal Tugas
          </ActionButton>
          <ActionButton>
            Histori Pekerjaan
          </ActionButton>
          <ActionButton>
            Evaluasi & Rating
          </ActionButton>
          <ActionButton variant="danger">
            Mitra Bermasalah
          </ActionButton>
        </div>
      </SectionCard>

      {/* ================= DATA SECTION ================= */}
      <SectionCard>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            Daftar Vendor & Teknisi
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

        <EmptyState text="Belum ada vendor atau teknisi terdaftar." />
      </SectionCard>

      {/* ================= INSIGHT & SLA ================= */}
      <SectionCard>
        <h2 className="text-sm font-semibold text-yellow-700 dark:text-yellow-300 mb-3">
          Insight & SLA
        </h2>

        <ul className="text-sm space-y-2 text-gray-700 dark:text-gray-300">
          <li>• 1 vendor melewati SLA pengerjaan bulan ini</li>
          <li>• Rata-rata waktu respon teknisi: 3,2 jam</li>
          <li>• Rating teknisi tertinggi: 4,8 / 5</li>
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
