//=======================================================
// apps\web\app\dashboard\(company)\reports\pajak\page.tsx
//=======================================================

"use client";

import { Receipt, CheckCircle, AlertTriangle } from "lucide-react";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";

export default function LaporanPajakPage() {
  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Laporan Pajak"
        subtitle="PPN, PPh, dan kepatuhan pajak"
        icon={<Receipt size={16} />}
        gradient
        className="mt-3"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <SummaryCard icon={CheckCircle} label="Status Pajak" value="Patuh" />
        <SummaryCard icon={Receipt} label="PPN" value="Terlapor" />
        <SummaryCard icon={AlertTriangle} label="PPh" value="Perlu Review" accent="yellow" />
      </div>

      <GlassCard className="p-5 text-sm">
        Seluruh laporan pajak disusun berdasarkan transaksi valid.
      </GlassCard>
    </div>
  );
}
