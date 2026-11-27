//=================================================================================================
//apps\web\shared\base-features\rfq-center\rfq-participation\components\RFQParticipationSummary.tsx
//=================================================================================================

import { BadgeCheck, Clock3, ClipboardCheck, FilePenLine, XCircle } from "lucide-react";
import SummaryCard from "@/components/ui/cards/SummaryCard";

type Props = { total: number; notSubmitted: number; waiting: number; accepted: number; rejected: number };

export default function RFQParticipationSummary({ total, notSubmitted, waiting, accepted, rejected }: Props) {
  return <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5" aria-label="Ringkasan RFQ yang diikuti">
    <SummaryCard icon={ClipboardCheck} label="Total diikuti" value={total} accent="primary" description="RFQ tersimpan diikuti" />
    <SummaryCard icon={FilePenLine} label="Belum ditawar" value={notSubmitted} accent="blue" description="Siap dilanjutkan ke penawaran" />
    <SummaryCard icon={Clock3} label="Menunggu hasil" value={waiting} accent="amber" description="Sedang ditinjau pemilik RFQ" />
    <SummaryCard icon={BadgeCheck} label="Diterima" value={accepted} accent="emerald" description="Penawaran disetujui" />
    <SummaryCard icon={XCircle} label="Ditolak" value={rejected} accent="red" description="Penawaran tidak terpilih" />
  </section>;
}
