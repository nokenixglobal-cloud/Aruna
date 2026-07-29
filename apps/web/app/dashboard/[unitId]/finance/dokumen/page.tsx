//======================================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\finance\dokumen\page.tsx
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
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function FinanceDokumenPage() {
  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Dokumen Finance"
        subtitle="Arsip & template keuangan"
        icon={<FileText size={16} />}
        gradient
        className="mt-3"
      />
      {/* ================= SUMMARY ================= */}

      <GlassCard>
        <ActionButton label="Upload Dokumen" />
      </GlassCard>
    </div>
  );
}
