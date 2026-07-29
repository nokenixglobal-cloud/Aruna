//==============================================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\rental-service\customer\page.tsx
//==============================================================================

"use client";

import ActionButton from "@/components/ui/buttons/ActionButton";
import {
  Users,
  UserCheck,
  UserX,
  FileText,
  Wallet,
  AlertTriangle,
  Plus,
} from "lucide-react";

/* ========================================================================= */
/* PAGE                                                                      */
/* ========================================================================= */

export default function CustomerPage() {
  return (
    <div className="px-4 pb-20 space-y-8">

      {/* ================= HEADER ================= */}
      <header className="pt-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800 dark:text-gray-200">
            Customer
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Data pelanggan, kontrak, dan histori transaksi rental
          </p>
        </div>

        <ActionButton variant="primary">
          <Plus size={16} />
          Tambah Customer
        </ActionButton>
      </header>

      {/* ================= SUMMARY KPI ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4">
        <SummaryCard
          icon={<Users />}
          label="Total Customer"
          value="58"
        />
        <SummaryCard
          icon={<UserCheck />}
          label="Customer Aktif"
          value="46"
        />
        <SummaryCard
          icon={<UserX />}
          label="Non Aktif"
          value="12"
        />
        <SummaryCard
          icon={<Wallet />}
          label="Nilai Kontrak"
          value="Rp 2,8 M"
        />
        <SummaryCard
          icon={<FileText />}
          label="Kontrak Aktif"
          value="31"
        />
        <SummaryCard
          icon={<AlertTriangle />}
          label="Piutang Bermasalah"
          value="3"
        />
      </div>

      {/* ================= QUICK ACTION ================= */}
      <SectionCard>
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Aksi Cepat Customer
        </h2>

        <div className="flex flex-wrap gap-3">
          <ActionButton>
            Lihat Semua Customer
          </ActionButton>
          <ActionButton>
            Kontrak Customer
          </ActionButton>
          <ActionButton>
            Histori Transaksi
          </ActionButton>
          <ActionButton>
            Piutang Customer
          </ActionButton>
          <ActionButton variant="danger">
            Blacklist Customer
          </ActionButton>
        </div>
      </SectionCard>

      {/* ================= DATA SECTION ================= */}
      <SectionCard>
        <EmptyState text="Belum ada customer terdaftar." />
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
