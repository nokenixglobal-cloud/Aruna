//======================================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\finance\kas-bank\page.tsx
//======================================================================

"use client";

import {
  Wallet,
  PiggyBank,
  CreditCard,
  ArrowDownUp,
  Landmark,
  ShieldAlert,
  Users,
  FileText,
  Settings,
  CalendarClock,
  BarChart3,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";

export default function FinanceKasBankPage() {
  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Kas & Bank"
        subtitle="Likuiditas & rekening"
        icon={<Landmark size={16} />}
        gradient
        className="mt-3"
      />
      {/* ================= SUMMARY ================= */}

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <SummaryCard icon={Wallet} label="Kas" value="Rp 420 Jt" accent="emerald" />
        <SummaryCard icon={Landmark} label="Bank" value="Rp 1,5 M" accent="blue" />
        <SummaryCard icon={Landmark} label="Total Likuid" value="Rp 1,9 M" accent="indigo" />
      </div>

      <GlassCard />
    </div>
  );
}
