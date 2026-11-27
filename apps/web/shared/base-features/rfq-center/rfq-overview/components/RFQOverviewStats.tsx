//=====================================================================================
//apps\web\shared\base-features\rfq-center\rfq-overview\components\RFQOverviewStats.tsx
//=====================================================================================
import { BriefcaseBusiness, ClipboardList, Handshake, Truck } from "lucide-react";
import StatCard from "@/components/ui/cards/StatCard";
import type { RFQOverviewMetrics } from "../types/rfq-overview.types";

export default function RFQOverviewStats({ metrics }: { metrics: RFQOverviewMetrics }) {
  return (
    <section aria-label="Statistik RFQ" className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
      <StatCard title="Total RFQ" value={metrics.totalRFQs} note={`${metrics.publishedRFQs} dipublikasikan · ${metrics.draftRFQs} draft`} icon={ClipboardList} variant="neutral" size="md" className="h-full transition-transform duration-300 hover:-translate-y-0.5" />
      <StatCard title="Penawaran masuk" value={metrics.offers} note="Total respons supplier" icon={BriefcaseBusiness} variant="success" size="md" className="h-full transition-transform duration-300 hover:-translate-y-0.5" />
      <StatCard title="Negosiasi aktif" value={metrics.activeNegotiations} note={`${metrics.acceptedNegotiations} kesepakatan disetujui`} icon={Handshake} variant="warning" size="md" className="h-full transition-transform duration-300 hover:-translate-y-0.5" />
      <StatCard title="Pelaksanaan aktif" value={metrics.activeExecutions} note={`${metrics.completedExecutions} pekerjaan selesai`} icon={Truck} variant="info" size="md" className="h-full transition-transform duration-300 hover:-translate-y-0.5" />
    </section>
  );
}
