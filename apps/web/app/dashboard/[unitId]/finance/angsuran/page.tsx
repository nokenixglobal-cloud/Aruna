//======================================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\finance\angsuran\page.tsx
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

export default function FinanceAngsuranPage() {
  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Angsuran"
        subtitle="Monitoring pembayaran angsuran"
        icon={<CalendarClock size={16} />}
        gradient
        className="mt-3"
      />
      {/* ================= SUMMARY ================= */}

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <SummaryCard icon={CalendarClock} label="Tagihan Bulan Ini" value="Rp 420 Jt" accent="indigo" />
        <SummaryCard icon={CalendarClock} label="Terbayar" value="Rp 398 Jt" accent="emerald" />
        <SummaryCard icon={CalendarClock} label="Tunggakan" value="Rp 22 Jt" accent="red" />
      </div>

      <GlassCard />
    </div>
  );
}
