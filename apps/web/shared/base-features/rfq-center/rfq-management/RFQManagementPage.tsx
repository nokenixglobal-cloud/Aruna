//=============================================================================
//apps\web\shared\base-features\rfq-center\rfq-management\RFQManagementPage.tsx
//=============================================================================
"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertCircle, ClipboardList, Info, Plus } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import { useRFQManagement } from "./hooks/useRFQManagement";
import RFQManagementFilters from "./components/RFQManagementFilters";
import RFQManagementList from "./components/RFQManagementList";
import RFQManagementSummary from "./components/RFQManagementSummary";
import type { RFQManagementPageProps } from "./types/rfq-management.types";

export default function RFQManagementPage(props: RFQManagementPageProps) {
  const mode = props.mode;
  const contextId = props.mode === "COMPANY" ? props.companyId : props.tenantId;
  const scopeLabel = mode === "COMPANY" ? "Company" : "Tenant";
  const basePath = mode === "COMPANY" ? "/dashboard/rfq-center" : `/dashboard/${encodeURIComponent(contextId)}/rfq-center`;
  const { visibleRFQs, query, setQuery, filter, setFilter, loading, loadError, actionError, publishingId, publish, summary } = useRFQManagement(mode);
  const [publishInfo, setPublishInfo] = useState("");

  const handlePublish = async (id: string) => {
    setPublishInfo("");
    if (await publish(id)) setPublishInfo("RFQ berhasil dipublikasikan dan sekarang dapat dilihat supplier.");
  };

  return <main className="space-y-5 pb-28 text-[var(--fg)] sm:space-y-6">
    <PageHeader
      title={`RFQ ${mode === "COMPANY" ? "Perusahaan" : "Tenant"}`}
      subtitle="Kelola permintaan pengadaan, pantau respons supplier, dan lanjutkan proses RFQ dari satu tempat."
      badge={`Dashboard ${scopeLabel} · Pengadaan`}
      icon={<ClipboardList size={27} strokeWidth={2} />}
      gradient
      className="!mb-0"
    />

    <RFQManagementSummary {...summary} label={scopeLabel.toLowerCase()} />

    <div className="flex items-start gap-3 rounded-2xl border border-sky-500/15 bg-gradient-to-r from-sky-500/[0.07] to-[var(--brand-primary-soft)]/35 px-4 py-3.5">
      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-sky-500/10 text-sky-600"><Info size={16} /></span>
      <div className="min-w-0"><p className="text-sm font-bold">Alur pengadaan dalam satu tempat</p><p className="mt-0.5 text-xs leading-5 text-[var(--text-soft)]">Simpan RFQ sebagai draft untuk diperiksa. Setelah dipublikasikan, supplier dapat mengirimkan penawaran melalui marketplace.</p></div>
    </div>

    <RFQManagementFilters query={query} filter={filter} count={visibleRFQs.length} total={summary.total} onQueryChange={setQuery} onFilterChange={setFilter} scopeLabel={scopeLabel} />

    {publishInfo && <p role="status" className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-700">{publishInfo}</p>}
    {actionError && <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-600">{actionError}</p>}
    {loadError && !loading ? <GlassCard className="!rounded-3xl !p-8 text-center"><AlertCircle size={22} className="mx-auto text-amber-600" /><h2 className="mt-3 font-bold">Daftar RFQ belum dapat dimuat</h2><p className="mt-1 text-sm text-[var(--text-soft)]">{loadError}</p></GlassCard> : (
      <RFQManagementList
        items={visibleRFQs}
        loading={loading}
        publishingId={publishingId}
        onPublish={(id) => void handlePublish(id)}
        previewHref={(id) => `${basePath}/rfq/${encodeURIComponent(id)}`}
        editHref={(id) => `${basePath}/rfq/create?draftId=${encodeURIComponent(id)}`}
        incomingOffersHref={(id) => `${basePath}/penawaran-masuk/${encodeURIComponent(id)}`}
      />
    )}

    <StickyActionCard
      icon={<ClipboardList size={18} />}
      title="Siap mengajukan kebutuhan pengadaan?"
      description="Buat RFQ baru, tinjau kembali detailnya, lalu publikasikan saat sudah siap."
      action={<Link href={`${basePath}/rfq/create`} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 text-sm font-bold text-[var(--primary-foreground)] shadow-sm transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/35"><Plus size={17} />Buat RFQ</Link>}
      className="mt-8"
    />
  </main>;
}
