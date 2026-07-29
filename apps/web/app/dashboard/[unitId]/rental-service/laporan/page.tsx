//=============================================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\rental-service\laporan\page.tsx
//=============================================================================

"use client";

import ActionButton from "@/components/ui/buttons/ActionButton";
import {
  FileText,
  Truck,
  Wallet,
  Wrench,
  BarChart3,
  Download,
} from "lucide-react";

/* ========================================================================= */
/* PAGE                                                                      */
/* ========================================================================= */

export default function LaporanRentalServicePage() {
  return (
    <div className="px-4 pb-20 space-y-8">

      {/* ================= HEADER ================= */}
      <header className="pt-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800 dark:text-gray-200">
            Laporan Rental Service
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Laporan operasional, keuangan, dan performa unit rental
          </p>
        </div>

        <ActionButton variant="primary">
          <Download size={16} />
          Export Laporan
        </ActionButton>
      </header>

      {/* ================= SUMMARY KPI ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-4">
        <SummaryCard
          icon={<Truck />}
          label="Total Unit"
          value="42"
        />
        <SummaryCard
          icon={<Wrench />}
          label="Total Servis"
          value="18"
        />
        <SummaryCard
          icon={<Wallet />}
          label="Pendapatan"
          value="Rp 1,2 M"
        />
        <SummaryCard
          icon={<BarChart3 />}
          label="Utilisasi"
          value="86%"
        />
        <SummaryCard
          icon={<FileText />}
          label="Total Laporan"
          value="12"
        />
      </div>

      {/* ================= FILTER & EXPORT ================= */}
      <SectionCard>
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Filter & Jenis Laporan
        </h2>

        <div className="flex flex-wrap gap-3">
          <ActionButton>
            Laporan Rental
          </ActionButton>
          <ActionButton>
            Laporan Service
          </ActionButton>
          <ActionButton>
            Laporan Keuangan
          </ActionButton>
          <ActionButton>
            Utilisasi Aset
          </ActionButton>
        </div>
      </SectionCard>

      {/* ================= DATA SECTION ================= */}
      <SectionCard>
        <EmptyState text="Belum ada data laporan untuk periode yang dipilih." />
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
