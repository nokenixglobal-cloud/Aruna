//============================================================================================
//apps\web\shared\base-features\rfq-center\rfq-management\components\RFQManagementSummary.tsx
//============================================================================================

import { CheckCircle2, ClipboardList, FileText, Send } from "lucide-react";
import SummaryCard from "@/components/ui/cards/SummaryCard";

type Props = { total: number; draft: number; published: number; offers: number; label: string };

export default function RFQManagementSummary({ total, draft, published, offers, label }: Props) {
  return <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label={`Ringkasan RFQ ${label}`}>
    <SummaryCard icon={ClipboardList} label="Total RFQ" value={total} accent="primary" description="Semua permintaan pengadaan" />
    <SummaryCard icon={FileText} label="Draft" value={draft} accent="amber" description="Belum ditampilkan ke supplier" />
    <SummaryCard icon={Send} label="Dipublikasikan" value={published} accent="blue" description="Tayang di RFQ marketplace" />
    <SummaryCard icon={CheckCircle2} label="Penawaran masuk" value={offers} accent="emerald" description="Respons dari supplier" />
  </section>;
}
