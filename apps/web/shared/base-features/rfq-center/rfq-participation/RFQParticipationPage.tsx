//===================================================================================
//apps\web\shared\base-features\rfq-center\rfq-participation\RFQParticipationPage.tsx
//===================================================================================

"use client";

import { AlertCircle, Info, Send } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import { useRFQParticipation } from "./hooks/useRFQParticipation";
import RFQParticipationSummary from "./components/RFQParticipationSummary";
import RFQParticipationFilters from "./components/RFQParticipationFilters";
import RFQParticipationList from "./components/RFQParticipationList";
import type { RFQParticipationPageProps } from "./types/rfq-participation.types";

export default function RFQParticipationPage(props: RFQParticipationPageProps) {
  const mode = props.mode;
  const contextId = props.mode === "COMPANY" ? props.companyId : props.tenantId;
  const rootPath = mode === "COMPANY" ? "/dashboard/rfq-center" : `/dashboard/${encodeURIComponent(contextId)}/rfq-center`;
  const scopeLabel = mode === "COMPANY" ? "Company" : "Tenant";
  const { records, visibleRecords, query, setQuery, filter, setFilter, loading, error, summary } = useRFQParticipation(mode);

  return <main className="space-y-5 pb-16 text-[var(--fg)] sm:space-y-6">
    <PageHeader
      title="RFQ yang Diikuti"
      subtitle="Simpan RFQ yang ingin diikuti, lalu pantau prosesnya dan lanjutkan ke penawaran kapan saja sebelum tenggat."
      badge={`Dashboard ${scopeLabel} · Partisipasi RFQ`}
      icon={<Send size={26} strokeWidth={2} />}
      gradient
      className="!mb-0"
    />

    <RFQParticipationSummary {...summary} />

    <div className="flex items-start gap-3 rounded-2xl border border-sky-500/15 bg-gradient-to-r from-sky-500/[0.07] to-[var(--brand-primary-soft)]/35 px-4 py-3.5">
      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-sky-500/10 text-sky-600"><Info size={16} /></span>
      <div className="min-w-0"><p className="text-sm font-bold">Perjalanan penawaran Anda</p><p className="mt-0.5 text-xs leading-5 text-[var(--text-soft)]">Status penawaran dan status RFQ ditampilkan terpisah. Anda dapat memperbarui harga selama masa penerimaan masih aktif.</p></div>
    </div>

    <RFQParticipationFilters query={query} filter={filter} count={visibleRecords.length} total={records.length} onQueryChange={setQuery} onFilterChange={setFilter} />
    {error ? <GlassCard className="!rounded-3xl !p-8 text-center"><AlertCircle size={22} className="mx-auto text-amber-600" /><h2 className="mt-3 font-bold">Daftar RFQ yang diikuti belum dapat dimuat</h2><p className="mt-1 text-sm text-[var(--text-soft)]">{error}</p></GlassCard> : <RFQParticipationList
      items={visibleRecords}
      hasRecords={records.length > 0}
      loading={loading}
      detailHref={(rfqId) => `${rootPath}/penawaran/${encodeURIComponent(rfqId)}`}
      reviewHref={(rfqId) => `${rootPath}/penawaran/${encodeURIComponent(rfqId)}/detail`}
      editHref={(rfqId) => `${rootPath}/penawaran/${encodeURIComponent(rfqId)}/edit`}
      marketplaceHref={(rfqId) => `/rfq-center/${encodeURIComponent(rfqId)}`}
    />}
  </main>;
}
