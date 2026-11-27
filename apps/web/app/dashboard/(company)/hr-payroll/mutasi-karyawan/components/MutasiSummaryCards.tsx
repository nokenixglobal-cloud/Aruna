"use client";

import { CheckCircle2, Clock3, Shuffle, XCircle } from "lucide-react";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import type { MutasiCounts } from "../types/mutasi";

type Props = { counts: MutasiCounts };

export default function MutasiSummaryCards({ counts }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <SummaryCard icon={Shuffle} title="Total Mutasi" value={counts.total} description="Seluruh pengajuan" accent="primary" />
      <SummaryCard icon={Clock3} title="Menunggu" value={counts.pending} description="Menunggu persetujuan" accent="amber" tone="warning" />
      <SummaryCard icon={CheckCircle2} title="Disetujui" value={counts.approved} description="Mutasi disetujui" accent="emerald" tone="success" />
      <SummaryCard icon={XCircle} title="Ditolak" value={counts.rejected} description="Pengajuan ditolak" accent="red" tone="danger" />
    </div>
  );
}
