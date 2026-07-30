//=============================================================
// apps\web\app\dashboard\(company)\reports\operasional\page.tsx
//=============================================================

"use client";

import { Activity, CheckCircle } from "lucide-react";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import PageHeader from "@/components/ui/common/PageHeader";

export default function LaporanOperasionalPage() {
  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Laporan Operasional"
        subtitle="Aktivitas dan performa proses bisnis"
        icon={<Activity size={16} />}
        gradient
        className="mt-3"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <SummaryCard icon={Activity} label="Aktivitas Harian" value="Normal" />
        <SummaryCard icon={CheckCircle} label="SLA" value="Terpenuhi" />
      </div>
    </div>
  );
}
