"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, CalendarClock, CheckCircle2, ClipboardCheck, Clock3, Download, FileText, Image as ImageIcon, PackageCheck, PencilLine, Wallet } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import StatusPill from "@/components/ui/common/StatusPill";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import type { RFQMode } from "../rfq-create/types/rfq.types";
import { useRFQOfferReview } from "./hooks/useRFQOfferReview";
import RFQOfferReferenceCard from "./components/RFQOfferReferenceCard";
import { formatRFQOfferDate, formatRFQOfferMoney, resolveRFQAttachmentUrl, spellRFQOfferRupiah } from "./utils/rfq-offer.utils";
import { RFQ_OFFER_PDF_NAME } from "./utils/rfq-offer-pdf";

type Props = { mode: RFQMode; contextId: string; rfqId: string };

const offerStatus = (value?: string) => {
  const status = String(value ?? "").toUpperCase();
  if (status === "ACCEPTED") return { label: "Diterima", color: "emerald" as const };
  if (status === "REJECTED") return { label: "Ditolak", color: "rose" as const };
  if (status === "WITHDRAWN") return { label: "Ditarik", color: "gray" as const };
  return { label: "Terkirim", color: "blue" as const };
};

export default function RFQOfferReviewPage({ mode, contextId, rfqId }: Props) {
  const { rfq, offer, loading, error } = useRFQOfferReview(rfqId, mode);
  const rootPath = mode === "COMPANY" ? "/dashboard/rfq-center" : `/dashboard/${encodeURIComponent(contextId)}/rfq-center`;
  const editHref = `${rootPath}/penawaran/${encodeURIComponent(rfqId)}/edit`;
  const canEdit = Boolean(offer?.id && offer.status === "SUBMITTED" && rfq?.status === "PUBLISHED" && new Date(rfq.submission_deadline).getTime() > Date.now());
  const files = offer?.attachments ?? [];
  const offerLetter = files.find((file) => file.file_kind === "document" && file.original_name === RFQ_OFFER_PDF_NAME);
  const documents = files.filter((file) => file.file_kind === "document" && file.original_name !== RFQ_OFFER_PDF_NAME);

  return <main className="space-y-5 pb-28 text-[var(--fg)] sm:space-y-6">
    <PageHeader
      title="Detail Penawaran"
      subtitle="Tinjau harga per item, komitmen, PPN, dan dokumen yang sudah Anda kirim."
      badge={`Dashboard ${mode === "COMPANY" ? "Company" : "Tenant"} · RFQ`}
      icon={<ClipboardCheck size={27} />}
      gradient
      className="!mb-0"
      actions={<Link href={`${rootPath}/penawaran`} className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3.5 text-xs font-bold text-[var(--fg)] transition hover:border-[var(--brand-primary)]/40 hover:text-[var(--brand-primary)]"><ArrowLeft size={15} />Kembali ke daftar</Link>}
    />

    {loading && <GlassCard className="grid min-h-48 place-items-center !rounded-3xl !p-8 text-sm text-[var(--text-soft)]"><span><span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-[var(--brand-primary)]/30 border-t-[var(--brand-primary)] align-[-3px]" />Memuat detail penawaran...</span></GlassCard>}
    {!loading && error && <GlassCard className="!rounded-3xl !p-8 text-center"><ClipboardCheck size={23} className="mx-auto text-amber-600" /><h2 className="mt-3 font-bold">Detail penawaran belum dapat dimuat</h2><p role="alert" className="mt-1 text-sm text-[var(--text-soft)]">{error}</p><Link href={`${rootPath}/penawaran`} className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[var(--brand-primary)]"><ArrowLeft size={14} />Kembali ke daftar</Link></GlassCard>}
    {!loading && !error && rfq && offer && <>
      <RFQOfferReferenceCard rfq={rfq} />

      <GlassCard className="!overflow-hidden !rounded-3xl !p-0">
        <div className="bg-gradient-to-br from-[var(--brand-primary-soft)]/70 via-[var(--card)] to-[var(--surface-soft)] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><CheckCircle2 size={21} /></span><div><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--brand-primary)]">Penawaran Anda{offer.bidder_company_unit_name ? ` · ${offer.bidder_company_unit_name}` : ""}</p><h2 className="mt-0.5 text-lg font-extrabold">{rfq.title}</h2><p className="mt-0.5 font-mono text-[11px] text-[var(--text-soft)]">{rfq.internal_reference}</p></div></div>
            <StatusPill color={offerStatus(offer.status).color} label={offerStatus(offer.status).label} size="sm" />
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Summary icon={<Wallet size={16} />} label="Grand Total" value={formatRFQOfferMoney(offer.grand_total ?? offer.offer_price)} emphasis />
            <Summary icon={<Clock3 size={16} />} label="Waktu pemenuhan" value={`${offer.duration_days} hari`} />
            <Summary icon={<CalendarClock size={16} />} label="Masa berlaku" value={formatRFQOfferDate(offer.valid_until)} />
            <Summary icon={<CheckCircle2 size={16} />} label="Dikirim" value={formatRFQOfferDate(offer.submitted_at, true)} />
          </div>
        </div>
      </GlassCard>

      <GlassCard className="!overflow-hidden !rounded-3xl !p-0">
        <div className="flex items-center gap-3 border-b border-[var(--border-soft)] bg-[var(--surface-soft)]/35 px-5 py-4 sm:px-6"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><PackageCheck size={17} /></span><div><h2 className="text-sm font-extrabold">Rincian harga kebutuhan</h2><p className="mt-0.5 text-[11px] text-[var(--text-soft)]">Harga dan foto yang tercatat pada penawaran Anda.</p></div></div>
        <div className="overflow-x-auto [scrollbar-width:thin]"><div className="min-w-[760px]">
          <div className="grid grid-cols-[minmax(260px,1fr)_120px_160px_165px] gap-3 border-b border-[var(--border-soft)] px-5 py-2.5 text-[9px] font-bold uppercase tracking-wider text-[var(--text-soft)] sm:px-6"><span>Item kebutuhan</span><span>Jumlah</span><span className="text-right">Harga satuan</span><span className="text-right">Total harga</span></div>
          <div className="divide-y divide-[var(--border-soft)]">{(offer.items ?? []).map((item, index) => {
            const itemImages = files.filter((file) => file.file_kind === "image" && String(file.rfq_item_id ?? "") === String(item.rfq_item_id));
            return <div key={item.rfq_item_id} className="grid grid-cols-[minmax(260px,1fr)_120px_160px_165px] items-center gap-3 px-5 py-3 sm:px-6">
              <div className="flex min-w-0 items-center gap-2.5"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--brand-primary-soft)] text-[10px] font-extrabold text-[var(--brand-primary)]">{index + 1}</span><div className="flex min-w-0 items-center gap-2"><div className="min-w-0"><p className="truncate text-xs font-bold">{item.item_name}</p>{item.catalog_product_name && <p className="truncate text-[10px] text-[var(--brand-primary)]">Produk: {item.catalog_product_name}{item.catalog_brand_name ? ` · ${item.catalog_brand_name}` : ""}</p>}{itemImages.length > 0 ? <div className="mt-1 flex gap-1.5">{itemImages.slice(0, 3).map((image) => <a key={image.id} href={resolveRFQAttachmentUrl(image.file_url)} target="_blank" rel="noreferrer" title={image.original_name} className="h-8 w-8 overflow-hidden rounded-md border border-[var(--border-soft)]"><img src={resolveRFQAttachmentUrl(image.file_url)} alt={image.original_name} className="h-full w-full object-cover" /></a>)}</div> : item.catalog_product_image_url && <a href={resolveRFQAttachmentUrl(item.catalog_product_image_url)} target="_blank" rel="noreferrer" className="mt-1 inline-flex h-8 w-8 overflow-hidden rounded-md border border-[var(--border-soft)]"><img src={resolveRFQAttachmentUrl(item.catalog_product_image_url)} alt={item.catalog_product_name || item.item_name} className="h-full w-full object-cover" /></a>}</div></div></div>
              <span className="text-xs font-semibold tabular-nums">{Number(item.quantity).toLocaleString("id-ID", { maximumFractionDigits: 2 })} <span className="text-[10px] text-[var(--text-soft)]">{item.unit_name}</span></span>
              <span className="text-right text-xs font-semibold tabular-nums">{formatRFQOfferMoney(item.unit_price)}</span>
              <span className="text-right text-xs font-extrabold tabular-nums">{formatRFQOfferMoney(item.line_total)}</span>
            </div>;
          })}</div>
        </div></div>
        <div className="grid gap-4 border-t border-[var(--border-soft)] bg-[var(--surface-soft)]/30 p-5 sm:grid-cols-[minmax(0,1fr)_minmax(260px,.65fr)] sm:p-6">
          <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] p-4"><p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-soft)]">Terbilang</p><p className="mt-2 text-sm font-semibold leading-6">{spellRFQOfferRupiah(Number(offer.grand_total ?? offer.offer_price))}</p></div>
          <div className="space-y-2.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] p-4 text-xs"><Amount label="Total penawaran" value={formatRFQOfferMoney(offer.offer_price)} /><Amount label={`PPN (${Number(offer.ppn_rate ?? 0)}%)`} value={formatRFQOfferMoney(offer.ppn_amount)} /><Amount label="Grand Total" value={formatRFQOfferMoney(offer.grand_total ?? offer.offer_price)} strong /></div>
        </div>
      </GlassCard>

      <div className={offer.message?.trim() ? "grid items-start gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(300px,.85fr)]" : "space-y-4"}>
        {offer.message?.trim() && <GlassCard className="!rounded-3xl !p-5 sm:!p-6"><div className="flex items-center gap-2.5"><span className="grid h-9 w-9 place-items-center rounded-xl bg-sky-500/10 text-sky-600"><FileText size={17} /></span><div><h2 className="text-sm font-extrabold">Catatan penawaran</h2><p className="text-[11px] text-[var(--text-soft)]">Catatan yang tersimpan pada penawaran.</p></div></div><p className="mt-4 whitespace-pre-wrap rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-4 text-sm leading-6">{offer.message}</p><p className="mt-3 text-[10px] text-[var(--text-soft)]">Terakhir diperbarui {formatRFQOfferDate(offer.updated_at, true)}</p></GlassCard>}
        <GlassCard className="!rounded-3xl !p-5 sm:!p-6"><div className="flex items-center gap-2.5"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><FileText size={17} /></span><div><h2 className="text-sm font-extrabold">Surat dan dokumen penawaran</h2><p className="text-[11px] text-[var(--text-soft)]">{offerLetter ? `Surat PDF dan ${documents.length} lampiran pendukung.` : `${documents.length} lampiran pendukung.`}</p></div></div>{offerLetter && <a href={resolveRFQAttachmentUrl(offerLetter.file_url)} download={RFQ_OFFER_PDF_NAME} className="mt-4 flex min-w-0 items-center gap-2.5 rounded-xl border border-[var(--brand-primary)]/20 bg-[var(--brand-primary-soft)]/30 p-3 transition hover:border-[var(--brand-primary)]/45"><FileText size={16} className="shrink-0 text-[var(--brand-primary)]" /><span className="min-w-0 flex-1 truncate text-xs font-bold">Unduh Surat Penawaran (PDF)</span><Download size={14} className="shrink-0 text-[var(--brand-primary)]" /></a>}{documents.length ? <div className="mt-3 space-y-2">{documents.map((file) => <a key={file.id} href={resolveRFQAttachmentUrl(file.file_url)} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-2.5 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-3 transition hover:border-[var(--brand-primary)]/40">{file.mime_type.startsWith("image/") ? <ImageIcon size={16} className="shrink-0 text-[var(--brand-primary)]" /> : <FileText size={16} className="shrink-0 text-[var(--brand-primary)]" />}<span className="min-w-0 flex-1 truncate text-xs font-semibold">{file.original_name}</span><Download size={14} className="shrink-0 text-[var(--text-soft)]" /></a>)}</div> : !offerLetter && <p className="mt-4 rounded-xl border border-dashed border-[var(--border-soft)] p-4 text-xs text-[var(--text-soft)]">Belum ada surat atau dokumen tersimpan.</p>}</GlassCard>
      </div>

      <StickyActionCard
        icon={<ClipboardCheck size={18} />}
        title="Penawaran tersimpan"
        description={canEdit ? "Tinjau kembali nilainya, atau buka form untuk memperbarui penawaran sebelum tenggat." : "Anda dapat meninjau rincian dan dokumen penawaran ini."}
        action={<div className="flex w-full flex-col-reverse items-stretch justify-end gap-2 sm:w-auto sm:flex-row sm:items-center"><Link href={`${rootPath}/penawaran`} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-4 text-xs font-semibold text-[var(--text-soft)]"><ArrowLeft size={14} />Daftar penawaran</Link>{canEdit && <Link href={editHref} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 text-xs font-bold text-[var(--primary-foreground)] shadow-sm hover:brightness-110"><PencilLine size={14} />Edit Penawaran</Link>}</div>}
        className="mt-6"
      />
    </>}
    {!loading && !error && rfq && !offer && <GlassCard className="!rounded-3xl !p-8 text-center"><h2 className="font-bold">Belum ada penawaran tersimpan</h2><p className="mt-1 text-sm text-[var(--text-soft)]">RFQ ini belum memiliki penawaran dari akun Anda.</p><Link href={`${rootPath}/penawaran/${encodeURIComponent(rfqId)}`} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-xs font-bold text-[var(--primary-foreground)]">Buat penawaran</Link></GlassCard>}
  </main>;
}

function Summary({ icon, label, value, emphasis = false }: { icon: ReactNode; label: string; value: string; emphasis?: boolean }) {
  return <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--card)]/75 p-3.5"><div className="flex items-center gap-1.5 text-[var(--text-soft)]">{icon}<span className="text-[10px] font-semibold">{label}</span></div><p className={`mt-1.5 truncate text-sm font-extrabold ${emphasis ? "text-[var(--brand-primary)]" : "text-[var(--fg)]"}`}>{value}</p></div>;
}

function Amount({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return <div className={`flex items-center justify-between gap-4 ${strong ? "border-t border-[var(--border-soft)] pt-3 text-sm font-extrabold" : "text-[var(--text-soft)]"}`}><span>{label}</span><span className={`shrink-0 text-right tabular-nums ${strong ? "text-[var(--brand-primary)]" : "font-bold text-[var(--fg)]"}`}>{value}</span></div>;
}
