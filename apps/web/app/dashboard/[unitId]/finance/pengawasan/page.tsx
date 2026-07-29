//=========================================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\finance\pengawasan\page.tsx
//=========================================================================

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
import KeyValueRow from "@/components/ui/common/KeyValueRow";

export default function FinancePengawasanPage() {
  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Pengawasan"
        subtitle="Kesehatan & risiko koperasi"
        icon={<ShieldAlert size={16} />}
        gradient
        className="mt-15"
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard icon={ShieldAlert} label="NPL" value="2,1%" accent="red" />
        <SummaryCard icon={ShieldAlert} label="Likuiditas" value="Aman" accent="emerald" />
        <SummaryCard icon={ShieldAlert} label="Kepatuhan" value="Baik" accent="blue" />
        <SummaryCard icon={ShieldAlert} label="Audit Aktif" value="1" accent="amber" />
      </div>

      <GlassCard>
        <KeyValueRow label="Status Umum" value="Sehat" />
      </GlassCard>
    </div>
  );
}
