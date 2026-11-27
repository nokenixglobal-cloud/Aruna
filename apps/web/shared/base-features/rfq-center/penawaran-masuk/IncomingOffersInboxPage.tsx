//====================================================================================
//apps\web\shared\base-features\rfq-center\penawaran-masuk\IncomingOffersInboxPage.tsx
//====================================================================================

"use client";

import { AlertCircle, FileSearch, LoaderCircle, RefreshCw } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import SearchInput from "@/components/ui/forms/SearchInput";
import IncomingOffersInboxSummary from "./components/IncomingOffersInboxSummary";
import IncomingOffersInboxList from "./components/IncomingOffersInboxList";
import { useIncomingOffersInbox } from "./hooks/useIncomingOffersInbox";
import type { IncomingOffersInboxPageProps } from "./types/incoming-offers-inbox.types";

export default function IncomingOffersInboxPage({ mode, contextId }: IncomingOffersInboxPageProps) {
  const basePath = mode === "COMPANY" ? "/dashboard/rfq-center" : `/dashboard/${encodeURIComponent(contextId)}/rfq-center`;
  const { visibleItems, query, setQuery, loading, error, reload, summary } = useIncomingOffersInbox(mode);

  return <main className="space-y-5 pb-10 text-[var(--fg)] sm:space-y-6">
    <PageHeader title="Penawaran Masuk" subtitle="Pantau RFQ yang telah menerima respons supplier, lalu tinjau setiap penawaran dari satu halaman." badge={`Dashboard ${mode === "COMPANY" ? "Company" : "Tenant"} · Pengadaan`} icon={<FileSearch size={27} strokeWidth={2}/>} gradient className="!mb-0" />
    <IncomingOffersInboxSummary {...summary}/>
    <div className="flex items-start gap-3 rounded-2xl border border-sky-500/15 bg-gradient-to-r from-sky-500/[0.07] to-[var(--brand-primary-soft)]/35 px-4 py-3.5"><span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-sky-500/10 text-sky-600"><FileSearch size={16}/></span><div className="min-w-0"><p className="text-sm font-bold">Tinjau respons berdasarkan RFQ</p><p className="mt-0.5 text-xs leading-5 text-[var(--text-soft)]">Setiap kartu merangkum jumlah supplier yang merespons. Buka detail RFQ untuk membandingkan nilai, rincian, komitmen, dan dokumen penawaran.</p></div></div>
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div className="w-full sm:max-w-xl"><SearchInput label="Cari RFQ" placeholder="Nomor, judul, lokasi, atau jenis pengadaan..." value={query} onChange={setQuery}/></div><p className="shrink-0 pb-1 text-xs font-semibold text-[var(--text-soft)]">{visibleItems.length} dari {summary.rfqCount} RFQ</p></div>
    {error && !loading && <GlassCard className="!rounded-3xl !p-6 text-center"><AlertCircle size={22} className="mx-auto text-amber-600"/><h2 className="mt-3 font-bold">Daftar penawaran belum dapat dimuat</h2><p role="alert" className="mt-1 text-sm text-[var(--text-soft)]">{error}</p><button type="button" onClick={() => void reload()} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-xs font-bold text-[var(--primary-foreground)]"><RefreshCw size={14}/>Coba lagi</button></GlassCard>}
    {loading && <GlassCard className="grid min-h-48 place-items-center !rounded-3xl !p-8 text-sm text-[var(--text-soft)]"><span><LoaderCircle size={18} className="mr-2 inline animate-spin text-[var(--brand-primary)]"/>Memuat daftar penawaran...</span></GlassCard>}
    {!loading && !error && <IncomingOffersInboxList items={visibleItems} basePath={basePath} query={query}/>}
  </main>;
}
