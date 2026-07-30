//================================================================
// apps\web\app\dashboard\(company)\reports\aset-fasilitas\page.tsx
//================================================================

"use client";

import { Warehouse, Wrench, Trash2 } from "lucide-react";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import PageHeader from "@/components/ui/common/PageHeader";

export default function LaporanAsetPage() {
  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Laporan Aset & Fasilitas"
        subtitle="Nilai, kondisi, dan siklus aset"
        icon={<Warehouse size={16} />}
        gradient
        className="mt-3"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <SummaryCard icon={Warehouse} label="Total Aset" value="128" />
        <SummaryCard icon={Wrench} label="Perawatan" value="9" />
        <SummaryCard icon={Trash2} label="Disposal" value="3" accent="red" />
      </div>
    </div>
  );
}
