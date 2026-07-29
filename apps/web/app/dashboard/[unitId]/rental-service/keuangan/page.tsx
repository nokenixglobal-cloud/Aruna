//==============================================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\rental-service\keuangan\page.tsx
//==============================================================================

"use client";

import ActionButton from "@/components/ui/buttons/ActionButton";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowDownUp,
  Layers,
  CreditCard,
  Plus,
  FileText,
} from "lucide-react";

/* ========================================================================= */
/* PAGE                                                                      */
/* ========================================================================= */

export default function KeuanganPage() {
  return (
    <div className="px-4 pb-20 space-y-8">

      {/* ================= HEADER ================= */}
      <header className="pt-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800 dark:text-gray-200">
            Keuangan Rental Service
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Pendapatan, biaya, dan arus kas unit usaha rental service
          </p>
        </div>

        <ActionButton variant="primary">
          <Plus size={16} />
          Input Transaksi
        </ActionButton>
      </header>

      {/* ================= SUMMARY KPI ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4">
        <SummaryCard
          icon={<Wallet />}
          label="Saldo Kas"
          value="Rp 420 Jt"
        />
        <SummaryCard
          icon={<TrendingUp />}
          label="Pendapatan"
          value="Rp 1,2 M"
        />
        <SummaryCard
          icon={<TrendingDown />}
          label="Biaya"
          value="Rp 760 Jt"
        />
        <SummaryCard
          icon={<ArrowDownUp />}
          label="Cashflow"
          value="+ Rp 440 Jt"
        />
        <SummaryCard
          icon={<Layers />}
          label="Piutang"
          value="Rp 180 Jt"
        />
        <SummaryCard
          icon={<CreditCard />}
          label="Hutang"
          value="Rp 95 Jt"
        />
      </div>

      {/* ================= QUICK ACTION ================= */}
      <SectionCard>
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Aksi Keuangan Unit
        </h2>

        <div className="flex flex-wrap gap-3">
          <ActionButton>
            Pendapatan
          </ActionButton>
          <ActionButton>
            Beban & Biaya
          </ActionButton>
          <ActionButton>
            Cashflow
          </ActionButton>
          <ActionButton>
            Piutang
          </ActionButton>
          <ActionButton>
            Hutang
          </ActionButton>
          <ActionButton>
            Laporan Keuangan
          </ActionButton>
        </div>
      </SectionCard>

      {/* ================= DATA SECTION ================= */}
      <SectionCard>
        <EmptyState text="Belum ada data transaksi keuangan unit rental." />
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
