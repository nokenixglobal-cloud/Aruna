//=====================================================
// apps\web\app\dashboard\(company)\reports\sdm\page.tsx
//=====================================================

"use client";

import { Users, CheckCircle } from "lucide-react";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import PageHeader from "@/components/ui/common/PageHeader";

export default function LaporanSDMPage() {
  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Laporan SDM"
        subtitle="Kepegawaian dan produktivitas"
        icon={<Users size={16} />}
        gradient
        className="mt-3"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <SummaryCard icon={Users} label="Total Pegawai" value="25" />
        <SummaryCard icon={CheckCircle} label="Hadir" value="22" />
      </div>
    </div>
  );
}
