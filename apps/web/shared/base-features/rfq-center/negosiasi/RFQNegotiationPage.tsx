//=========================================================================
//apps\web\shared\base-features\rfq-center\negosiasi\RFQNegotiationPage.tsx
//=========================================================================

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, ArrowLeft, BadgeCheck, LoaderCircle, MessageCircle, RefreshCw, Send } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import { useRFQNegotiation } from "./hooks/useRFQNegotiation";
import RFQNegotiationOfferCard from "./components/RFQNegotiationOfferCard";
import RFQNegotiationPricingForm from "./components/RFQNegotiationPricingForm";
import RFQNegotiationHistory from "./components/RFQNegotiationHistory";
import RFQNegotiationAcceptModal from "./components/RFQNegotiationAcceptModal";
import type { RFQNegotiationPageProps } from "./types/rfq-negotiation.types";

export default function RFQNegotiationPage({ mode, contextId, rfqId, offerId }: RFQNegotiationPageProps) {
  const router = useRouter();
  const [acceptModalOpen, setAcceptModalOpen] = useState(false);
  const basePath = mode === "COMPANY" ? "/dashboard/rfq-center" : `/dashboard/${encodeURIComponent(contextId)}/rfq-center`;
  const { data, draft, updateDraft, updatePrice, totals, loading, saving, accepting, startingChat, error, success, submit, accept, openChat, reload } = useRFQNegotiation(mode, rfqId, offerId);
  const latestRound = data?.rounds?.[0] ?? null;
  const actorType = data?.is_owner ? "OWNER" : "SUPPLIER";
  const agreementAccepted = data?.offer.status === "ACCEPTED" || latestRound?.status === "ACCEPTED";
  const waitingForResponse = latestRound?.status === "PROPOSED" && latestRound.proposer_type === actorType;
  const canAccept = Boolean(latestRound?.status === "PROPOSED" && latestRound.proposer_type !== actorType && !agreementAccepted);
  const canSendRevision = Boolean(data && !agreementAccepted && !waitingForResponse);
  const handleOpenChat = async () => {
    const url = await openChat();
    if (url) router.push(url);
  };
  const handleAccept = async () => {
    if (await accept()) setAcceptModalOpen(false);
  };

  if (!rfqId || !offerId) return <GlassCard className="!rounded-3xl !p-8 text-center"><AlertCircle size={23} className="mx-auto text-amber-600" /><h2 className="mt-3 font-bold">Penawaran belum dipilih</h2><p className="mt-1 text-sm text-[var(--text-soft)]">Buka negosiasi dari detail penawaran masuk.</p><Link href={`${basePath}/penawaran-masuk`} className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[var(--brand-primary)]"><ArrowLeft size={14} />Kembali ke penawaran masuk</Link></GlassCard>;

  return <main className="space-y-5 pb-28 text-[var(--fg)] sm:space-y-6">
    <PageHeader title="Ruang Negosiasi" subtitle="Bandingkan penawaran awal dengan revisi harga dan diskusikan detailnya langsung dengan supplier." badge={`${mode === "COMPANY" ? "Company" : "Tenant"} · RFQ`} icon={<MessageCircle size={27} />} gradient className="!mb-0" actions={<button type="button" onClick={() => router.back()} className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3.5 text-xs font-bold text-[var(--fg)] transition hover:border-[var(--brand-primary)]/40 hover:text-[var(--brand-primary)]"><ArrowLeft size={15}/>Kembali</button>} />

    {loading && <GlassCard className="grid min-h-48 place-items-center !rounded-3xl !p-8 text-sm text-[var(--text-soft)]"><span><LoaderCircle size={17} className="mr-2 inline animate-spin text-[var(--brand-primary)]" />Memuat penawaran dan riwayat negosiasi...</span></GlassCard>}
    {error && !loading && !data && <GlassCard className="!rounded-3xl !p-6 text-center"><AlertCircle size={22} className="mx-auto text-amber-600" /><p role="alert" className="mt-2 text-sm font-semibold">{error}</p><button type="button" onClick={() => void reload()} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-xs font-bold text-[var(--primary-foreground)]"><RefreshCw size={13} />Coba lagi</button></GlassCard>}
    {data && <>
      <RFQNegotiationOfferCard data={data} />
      {data.rfq.status === "CLOSED" && <p className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs font-medium text-amber-700">Masa penerimaan penawaran baru sudah berakhir. Negosiasi untuk penawaran yang sudah masuk tetap dapat dilanjutkan.</p>}
      {agreementAccepted && <div role="status" className="flex items-start gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3.5 text-emerald-800"><span className="mt-0.5"><BadgeCheck size={18} /></span><div><p className="text-xs font-extrabold">Kesepakatan negosiasi sudah disetujui</p><p className="mt-1 text-[11px] leading-5 text-emerald-800/80">Revisi terakhir menjadi nilai final untuk penawaran ini. Pembahasan kontrak atau SPK dilanjutkan pada proses terpisah.</p></div></div>}
      {waitingForResponse && !agreementAccepted && <div role="status" className="rounded-2xl border border-amber-500/20 bg-amber-500/5 px-4 py-3.5"><p className="text-xs font-extrabold text-amber-800">Menunggu tanggapan pihak lain</p><p className="mt-1 text-[11px] leading-5 text-amber-800/80">Revisi terakhir sudah Anda kirim. Pihak penerima dapat menyetujuinya atau mengirim revisi balasan.</p></div>}
      {error && <p role="alert" className="rounded-xl border border-rose-500/20 bg-rose-500/5 px-4 py-3 text-xs font-semibold text-rose-700">{error}</p>}
      {success && <p role="status" className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-xs font-semibold text-emerald-700">{success}</p>}
      <div className={`grid items-start gap-4 ${canSendRevision ? "2xl:grid-cols-[minmax(0,1.45fr)_minmax(330px,.8fr)]" : ""}`}>
        {canSendRevision && <RFQNegotiationPricingForm data={data} draft={draft} totals={totals} onDraftChange={updateDraft} onPriceChange={updatePrice} />}
        <RFQNegotiationHistory rounds={data.rounds} />
      </div>
      {(canSendRevision || canAccept || !data.conversation_id) && <StickyActionCard
        icon={<MessageCircle size={17} />}
        title={agreementAccepted ? "Kesepakatan RFQ" : waitingForResponse ? "Revisi Anda menunggu tanggapan" : canAccept ? "Tinjau revisi penawaran" : `Diskusi langsung dengan ${data.is_owner ? data.offer.bidder_display_name : data.rfq.owner_name}`}
        description={agreementAccepted ? "Negosiasi telah disepakati; rincian final tersimpan di riwayat." : waitingForResponse ? "Pihak lain perlu menanggapi sebelum putaran negosiasi berikutnya." : canAccept ? "Anda dapat menyetujui nilai revisi atau mengirim penawaran balasan." : "Chat akan ditautkan ke RFQ dan penawaran ini; percakapan selanjutnya dilanjutkan dari fitur Chat global."}
        className="mt-6"
        bottomClassName="bottom-3"
        actionsClassName="flex-wrap"
        actions={<>
          {!data.conversation_id && <button type="button" onClick={() => void handleOpenChat()} disabled={startingChat || loading} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3.5 text-xs font-bold text-[var(--brand-primary)] transition hover:border-[var(--brand-primary)]/40 disabled:opacity-60">{startingChat ? <LoaderCircle size={14} className="animate-spin" /> : <MessageCircle size={14} />}Mulai chat</button>}
          {canAccept && <button type="button" onClick={() => setAcceptModalOpen(true)} disabled={accepting || saving || loading} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-emerald-600/25 bg-emerald-600/10 px-3.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-600/15 disabled:opacity-60"><BadgeCheck size={15} />Setujui penawaran</button>}
          {canSendRevision && <button type="button" onClick={() => void submit()} disabled={saving || accepting || loading || !data} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 text-xs font-bold text-[var(--primary-foreground)] shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60">{saving ? <LoaderCircle size={14} className="animate-spin" /> : <Send size={14} />}Kirim revisi negosiasi</button>}
        </>}
      />}
      {latestRound && <RFQNegotiationAcceptModal open={acceptModalOpen} data={data} round={latestRound} accepting={accepting} onClose={() => setAcceptModalOpen(false)} onConfirm={() => void handleAccept()} />}
    </>}
  </main>;
}
