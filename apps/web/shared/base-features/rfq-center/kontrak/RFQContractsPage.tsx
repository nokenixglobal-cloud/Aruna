//=====================================================================
//apps\web\shared\base-features\rfq-center\kontrak\RFQContractsPage.tsx
//=====================================================================
"use client";

import { BadgeCheck, FileText, LoaderCircle, RefreshCw } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import type { RFQContractsPageProps } from "./types/rfq-contract.types";
import { useRFQContracts } from "./hooks/useRFQContracts";
import AcceptedAgreementCard from "./components/AcceptedAgreementCard";

export default function RFQContractsPage({ mode, contextId }: RFQContractsPageProps) {
  const basePath = mode === "COMPANY" ? "/dashboard/rfq-center" : `/dashboard/${encodeURIComponent(contextId)}/rfq-center`;
  const { agreements, loading, error, reload } = useRFQContracts(mode);

  return (
    <main className="space-y-5 pb-10 text-[var(--fg)] sm:space-y-6">
      <PageHeader title="Kontrak & SPK" subtitle="Kesepakatan negosiasi yang disetujui tampil di sini sebagai dasar penyusunan kontrak." badge={`${mode === "COMPANY" ? "Company" : "Tenant"} · RFQ`} icon={<FileText size={27} />} gradient className="!mb-0" />

      <GlassCard className="!rounded-2xl !p-4 sm:!p-5"><div className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-700"><BadgeCheck size={19} /></span><div><h2 className="text-sm font-extrabold">Kesepakatan yang siap ditindaklanjuti</h2><p className="mt-0.5 text-[11px] text-[var(--text-soft)]">{agreements.length} negosiasi disetujui. Rincian final tetap tersimpan di riwayat negosiasi.</p></div></div></GlassCard>

      {loading && <GlassCard className="grid min-h-48 place-items-center !rounded-3xl !p-8 text-sm text-[var(--text-soft)]"><span><LoaderCircle size={17} className="mr-2 inline animate-spin text-[var(--brand-primary)]" />Memuat kesepakatan...</span></GlassCard>}
      {error && !loading && <GlassCard className="!rounded-3xl !p-6 text-center"><p role="alert" className="text-sm font-semibold text-rose-600">{error}</p><button type="button" onClick={() => void reload()} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-xs font-bold text-[var(--primary-foreground)]"><RefreshCw size={14} />Coba lagi</button></GlassCard>}
      {!loading && !error && agreements.length === 0 && <GlassCard className="!rounded-3xl !p-8 text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[var(--surface-soft)] text-[var(--text-soft)]"><FileText size={21} /></span><h2 className="mt-3 text-sm font-extrabold">Belum ada kesepakatan untuk kontrak</h2><p className="mx-auto mt-1 max-w-lg text-xs leading-5 text-[var(--text-soft)]">Setelah pihak penerima menyetujui revisi negosiasi, data final RFQ akan muncul di halaman ini.</p></GlassCard>}
      {!loading && !error && agreements.length > 0 && <div className="space-y-3">{agreements.map((agreement) => <AcceptedAgreementCard key={agreement.offer_id} agreement={agreement} href={`${basePath}/negosiasi?rfqId=${encodeURIComponent(agreement.rfq_id)}&offerId=${encodeURIComponent(agreement.offer_id)}`} />)}</div>}
      <p className="px-1 text-[10px] leading-5 text-[var(--text-soft)]">Halaman ini menampilkan kesepakatan final sebagai acuan. Pembuatan dan unggah berkas SPK merupakan langkah dokumen kontrak berikutnya.</p>
    </main>
  );
}
