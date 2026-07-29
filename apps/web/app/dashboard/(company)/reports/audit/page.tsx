//=================================================================
// D:\aruna\apps\web\app\dashboard\laporan\audit.aktivitas\page.tsx
//=================================================================

"use client";

import { ShieldCheck, AlertTriangle } from "lucide-react";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import PageHeader from "@/components/ui/common/PageHeader";

export default function LaporanAuditPage() {
  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Audit & Aktivitas"
        subtitle="Audit trail dan log aktivitas sistem"
        icon={<ShieldCheck size={16} />}
        gradient
        className="mt-3"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <SummaryCard icon={ShieldCheck} label="Audit Status" value="Aman" />
        <SummaryCard icon={AlertTriangle} label="Anomali" value="0" />
      </div>
    </div>
  );
}
