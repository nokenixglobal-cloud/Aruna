//===============================================================================
//apps\web\shared\base-features\rfq-center\penawaran-masuk\IncomingOffersPage.tsx
//===============================================================================

"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, ClipboardList, FileSearch, LoaderCircle, RefreshCw } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import { useIncomingOffers } from "./hooks/useIncomingOffers";
import IncomingOffersSummary from "./components/IncomingOffersSummary";
import IncomingOfferList from "./components/IncomingOfferList";
import IncomingOfferDetail from "./components/IncomingOfferDetail";
import type { IncomingRFQOffersPageProps } from "./types/incoming-offers.types";

export default function IncomingOffersPage({ mode, contextId, rfqId }: IncomingRFQOffersPageProps) {
  const router = useRouter();
  const basePath = mode === "COMPANY"
    ? "/dashboard/rfq-center"
    : `/dashboard/${encodeURIComponent(contextId)}/rfq-center`;
  const { data, offers, selectedOffer, selectedOfferId, selectOffer, loading, error, reload } = useIncomingOffers(mode, rfqId);
  const rfq = data?.rfq;

  return <main className="space-y-5 pb-10 text-[var(--fg)] sm:space-y-6">
    <PageHeader
      title="Penawaran Masuk"
      subtitle="Tinjau nilai, rincian item, komitmen, dan dokumen dari setiap supplier yang merespons RFQ ini."
      badge={`${mode === "COMPANY" ? "Company" : "Tenant"} · RFQ`}
      icon={<FileSearch size={27} strokeWidth={2} />}
      gradient
      className="!mb-0"
      actions={<button type="button" onClick={() => router.back()} className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3.5 text-xs font-bold text-[var(--fg)] transition hover:border-[var(--brand-primary)]/40 hover:text-[var(--brand-primary)]"><ArrowLeft size={15} />Kembali</button>}
    />

    {rfq && <GlassCard className="!rounded-2xl !p-4 sm:!p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><ClipboardList size={18} /></span><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-soft)]">Penawaran untuk RFQ {rfq.internal_reference ? `· ${rfq.internal_reference}` : ""}</p><h2 className="mt-0.5 truncate text-sm font-extrabold sm:text-base">{rfq.title}</h2></div></div><span className="rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-1 text-[11px] font-bold text-[var(--text-soft)]">{offers.length} penawaran</span></div></GlassCard>}

    {loading && <GlassCard className="grid min-h-52 place-items-center !rounded-3xl !p-8 text-sm text-[var(--text-soft)]"><span><LoaderCircle size={18} className="mr-2 inline animate-spin text-[var(--brand-primary)]" />Memuat penawaran masuk...</span></GlassCard>}
    {error && !loading && <GlassCard className="!rounded-3xl !p-6 text-center"><p role="alert" className="text-sm font-semibold text-rose-600">{error}</p><button type="button" onClick={() => void reload()} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-xs font-bold text-[var(--primary-foreground)]"><RefreshCw size={14} />Coba lagi</button></GlassCard>}
    {!loading && !error && data && <>
      <IncomingOffersSummary offers={offers} />
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(320px,0.82fr)_minmax(0,1.5fr)]">
        <div className="space-y-3"><div className="flex items-end justify-between gap-3 px-1"><div><h2 className="text-sm font-extrabold">Daftar supplier</h2><p className="mt-0.5 text-[11px] text-[var(--text-soft)]">Pilih penawaran untuk melihat detail.</p></div><span className="text-[11px] font-semibold text-[var(--text-soft)]">{offers.length} masuk</span></div><IncomingOfferList offers={offers} rfqAttachments={rfq?.attachments ?? []} selectedId={selectedOfferId} onSelect={selectOffer} /></div>
        <div className="space-y-3"><div className="px-1"><h2 className="text-sm font-extrabold">Detail penawaran</h2><p className="mt-0.5 text-[11px] text-[var(--text-soft)]">Nilai, harga per item, komitmen, dan lampiran.</p></div><IncomingOfferDetail
          offer={selectedOffer}
          rfqAttachments={rfq?.attachments ?? []}
          negotiationHref={selectedOffer && rfq?.procurement_method === "nego"
            ? `${basePath}/negosiasi?rfqId=${encodeURIComponent(rfqId)}&offerId=${encodeURIComponent(selectedOffer.id)}`
            : null}
        /></div>
      </div>
    </>}
  </main>;
}
