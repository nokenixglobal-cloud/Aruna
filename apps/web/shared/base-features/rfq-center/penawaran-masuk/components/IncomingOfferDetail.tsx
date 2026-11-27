//===========================================================================================
//apps\web\shared\base-features\rfq-center\penawaran-masuk\components\IncomingOfferDetail.tsx
//===========================================================================================

"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeftRight, Building2, CalendarClock, CheckCircle2, Download, FileText, Image as ImageIcon, Package, Percent, Wallet } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import type { IncomingOffer } from "../types/incoming-offers.types";
import { formatIncomingOfferDate, formatIncomingOfferMoney, incomingOfferDisplayStatus, incomingOfferNegotiationAuthor, incomingOfferPricingLabel } from "../utils/incoming-offers.utils";
import { resolveRFQAttachmentUrl } from "../../penawaran/utils/rfq-offer.utils";
import { RFQ_OFFER_PDF_NAME } from "../../penawaran/utils/rfq-offer-pdf";

const publicFileUrl = resolveRFQAttachmentUrl;

export default function IncomingOfferDetail({ offer, rfqAttachments = [], negotiationHref }: { offer: IncomingOffer | null; rfqAttachments?: Array<Record<string, any>>; negotiationHref?: string | null }) {
  if (!offer) return <GlassCard className="grid min-h-72 place-items-center !rounded-3xl !p-8 text-center"><div><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[var(--surface-soft)] text-[var(--text-soft)]"><Package size={20} /></span><h2 className="mt-3 font-bold">Pilih penawaran</h2><p className="mt-1 text-sm text-[var(--text-soft)]">Pilih supplier di daftar untuk melihat rincian dan dokumennya.</p></div></GlassCard>;
  const status = incomingOfferDisplayStatus(offer);
  const offerLetter = offer.attachments.find((file) => file.file_kind === "document" && file.original_name === RFQ_OFFER_PDF_NAME);
  const documents = offer.attachments.filter((file) => (file.file_kind === "document" || !file.rfq_item_id) && file.original_name !== RFQ_OFFER_PDF_NAME);
  const images = offer.attachments.filter((file) => file.file_kind === "image" && file.rfq_item_id);
  return <div className="space-y-4">
    <GlassCard className="!overflow-hidden !rounded-3xl !p-0">
      <div className="bg-gradient-to-br from-[var(--brand-primary-soft)]/80 via-[var(--card)] to-[var(--surface-soft)] p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-2xl bg-[var(--card)] text-[var(--brand-primary)] shadow-sm">{offer.bidder_logo_url ? <img src={publicFileUrl(offer.bidder_logo_url)} alt="" className="h-full w-full object-contain" /> : <Building2 size={21} />}</span><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--brand-primary)]">Penawaran dari {offer.bidder_type === "COMPANY" ? "company" : "tenant"}</p><h2 className="mt-1 truncate text-lg font-extrabold text-[var(--fg)] sm:text-xl">{offer.bidder_display_name}</h2>{offer.bidder_company_unit_name && <p className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-soft)]">{offer.bidder_company_unit_logo && <img src={publicFileUrl(offer.bidder_company_unit_logo)} alt="" className="h-4 w-4 rounded object-contain" />}Unit usaha: {offer.bidder_company_unit_name}</p>}</div></div><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full border px-3 py-1.5 text-xs font-bold ${status.className}`}>{status.label}</span><span className={`rounded-full px-3 py-1.5 text-xs font-bold ${offer.negotiation?.status === "ACCEPTED" ? "bg-emerald-500/10 text-emerald-700" : offer.negotiation ? "bg-violet-500/10 text-violet-700" : "bg-slate-500/10 text-slate-600"}`}>{incomingOfferPricingLabel(offer)}</span>{negotiationHref && <Link href={negotiationHref} className="inline-flex h-9 items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-3.5 text-xs font-bold text-[var(--primary-foreground)] shadow-sm transition hover:brightness-110"><ArrowLeftRight size={14} />Buka negosiasi</Link>}</div></div><div className="mt-5 grid gap-3 sm:grid-cols-3"><Kpi label={offer.negotiation ? "Nilai terbaru" : "Grand total penawaran"} value={formatIncomingOfferMoney(offer.grand_total)} icon={<Wallet size={16} />} /><Kpi label="Waktu pemenuhan" value={`${offer.duration_days} hari`} icon={<CalendarClock size={16} />} /><Kpi label={offer.negotiation ? "Negosiasi diperbarui" : "Diajukan"} value={formatIncomingOfferDate(offer.negotiation?.created_at ?? offer.submitted_at)} icon={<CheckCircle2 size={16} />} /></div>{offer.negotiation && <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card)]/70 px-3 py-2.5 text-xs"><span className="font-semibold text-[var(--text-soft)]">Penawaran awal: <strong className="text-[var(--fg)]">{formatIncomingOfferMoney(offer.initial_offer?.grand_total)}</strong></span><span className="text-[var(--text-soft)]">{incomingOfferNegotiationAuthor(offer)}{offer.negotiation.accepted_at ? ` · Disepakati ${formatIncomingOfferDate(offer.negotiation.accepted_at, true)}` : ""}</span></div>}</div>
    </GlassCard>

    <GlassCard className="!rounded-3xl !p-4 sm:!p-5"><div className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><Package size={17} /></span><div><h3 className="text-sm font-extrabold">Rincian harga kebutuhan</h3><p className="text-[11px] text-[var(--text-soft)]">{offer.negotiation ? "Harga item mengikuti putaran negosiasi terbaru." : "Harga yang diajukan untuk setiap item RFQ."}</p></div></div>
      <div className="mt-4 space-y-2">{offer.items.map((item, index) => {
        const itemId = String(item.rfq_item_id ?? "");
        const itemImages = images.filter((image) => String(image.rfq_item_id ?? "") === itemId);
        const referenceImages = rfqAttachments.filter((image) => image.file_kind === "image" && String(image.rfq_item_id ?? "") === itemId);
        const itemPhotos: Array<{ id: string; file_url: string; original_name: string; photoLabel: string }> = [
          ...itemImages.map((image) => ({
            id: String(image.id),
            file_url: image.file_url,
            original_name: image.original_name,
            photoLabel: "Foto supplier",
          })),
          ...referenceImages.map((image) => ({
            id: String(image.id),
            file_url: String(image.file_url ?? ""),
            original_name: String(image.original_name ?? "Foto acuan"),
            photoLabel: "Foto acuan",
          })),
          ...(item.catalog_product_image_url ? [{
            id: `catalog-${item.catalog_product_id ?? item.rfq_item_id}`,
            file_url: String(item.catalog_product_image_url),
            original_name: String(item.catalog_product_name || "Produk yang ditawarkan"),
            photoLabel: "Foto katalog",
          }] : []),
        ];
        return <div key={item.id} className="overflow-x-auto rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 [scrollbar-width:thin]">
          <div className="flex min-w-[570px] items-center gap-2 px-3 py-2.5">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--brand-primary-soft)] text-[10px] font-extrabold text-[var(--brand-primary)]">{index + 1}</span>
            <div className="flex w-fit shrink-0 items-center gap-1.5">
              {itemPhotos.length > 0 ? <>{itemPhotos.slice(0, 2).map((photo) => <a key={photo.id} href={publicFileUrl(photo.file_url)} target="_blank" rel="noreferrer" title={`${photo.photoLabel}: ${photo.original_name}`} className="group relative h-10 w-10 overflow-hidden rounded-lg border border-[var(--border-soft)] bg-[var(--card)]"><img src={publicFileUrl(photo.file_url)} alt={photo.original_name} className="h-full w-full object-cover transition group-hover:scale-105" /></a>)}{itemPhotos.length > 2 && <span className="grid h-8 min-w-8 place-items-center rounded-lg bg-[var(--card)] px-1 text-[9px] font-bold text-[var(--text-soft)]">+{itemPhotos.length - 2}</span>}</> : <span className="grid h-10 w-10 place-items-center rounded-lg border border-dashed border-[var(--border-soft)] bg-[var(--card)] text-[var(--text-soft)]"><ImageIcon size={15} /></span>}
            </div>
            <div className="min-w-0 flex-1"><p className="truncate text-xs font-extrabold text-[var(--fg)]">{item.item_name}</p>{item.catalog_product_name && <p className="mt-0.5 truncate text-[10px] text-[var(--brand-primary)]">Produk ditawarkan: {item.catalog_product_name}{item.catalog_brand_name ? ` · ${item.catalog_brand_name}` : ""}</p>}<p className="mt-1 whitespace-nowrap text-[10px] text-[var(--text-soft)]">{Number(item.quantity).toLocaleString("id-ID")} {item.unit_name}</p></div>
            <div className="w-40 shrink-0 text-right"><p className="text-[9px] font-semibold text-[var(--text-soft)]">Total Harga</p><p className="mt-0.5 whitespace-nowrap text-xs font-extrabold text-[var(--fg)]">{formatIncomingOfferMoney(item.line_total)}</p></div>
          </div>
        </div>;
      })}</div>
      <div className="mt-4 space-y-2 border-t border-[var(--border-soft)] pt-4 text-xs"><Amount label="Total penawaran" value={formatIncomingOfferMoney(offer.offer_price)} /><Amount label={<span className="inline-flex items-center gap-1"><Percent size={13} />PPN ({Number(offer.ppn_rate || 0)}%)</span>} value={formatIncomingOfferMoney(offer.ppn_amount)} /><Amount label="Grand total" value={formatIncomingOfferMoney(offer.grand_total)} strong /></div>
    </GlassCard>

    <GlassCard className="!rounded-3xl !p-4 sm:!p-5"><div className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-sky-500/10 text-sky-600"><FileText size={17} /></span><div><h3 className="text-sm font-extrabold">Surat dan dokumen penawaran</h3><p className="text-[11px] text-[var(--text-soft)]">{offer.negotiation ? "Catatan terbaru dari negosiasi dan lampiran supplier." : "PDF surat penawaran dan file pendukung supplier."}</p></div></div>{offer.message?.trim() && <p className="mt-4 whitespace-pre-wrap rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-4 text-sm leading-6 text-[var(--fg)]">{offer.message}</p>}<div className="mt-3 grid gap-2 sm:grid-cols-2"><Info label="Penawaran dikirim" value={formatIncomingOfferDate(offer.submitted_at, true)} /><Info label="Masa berlaku" value={formatIncomingOfferDate(offer.valid_until)} /></div>
      {offerLetter && <a href={publicFileUrl(offerLetter.file_url)} download={RFQ_OFFER_PDF_NAME} className="mt-4 flex min-w-0 items-center gap-2 rounded-xl border border-[var(--brand-primary)]/20 bg-[var(--brand-primary-soft)]/30 p-3 text-xs font-bold text-[var(--brand-primary)] hover:border-[var(--brand-primary)]/45"><FileText size={16} className="shrink-0" /><span className="min-w-0 flex-1 truncate">Unduh Surat Penawaran (PDF)</span><Download size={14} className="shrink-0" /></a>}
      {(documents.length > 0 || images.length > 0) && <div className="mt-4 border-t border-[var(--border-soft)] pt-4"><p className="mb-2 text-xs font-bold">Lampiran ({offer.attachments.length})</p><div className="grid gap-2 sm:grid-cols-2">{documents.map((file) => <a key={file.id} href={publicFileUrl(file.file_url)} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-3 text-xs font-semibold hover:border-[var(--brand-primary)]/40">{file.mime_type.startsWith("image/") ? <ImageIcon size={16} className="shrink-0 text-[var(--brand-primary)]" /> : <FileText size={16} className="shrink-0 text-[var(--brand-primary)]" />}<span className="min-w-0 flex-1 truncate">{file.original_name}</span><Download size={14} className="shrink-0 text-[var(--text-soft)]" /></a>)}{images.filter((file) => !file.rfq_item_id).map((file) => <a key={file.id} href={publicFileUrl(file.file_url)} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-3 text-xs font-semibold hover:border-[var(--brand-primary)]/40"><ImageIcon size={16} className="shrink-0 text-[var(--brand-primary)]" /><span className="min-w-0 flex-1 truncate">{file.original_name}</span><Download size={14} className="shrink-0 text-[var(--text-soft)]" /></a>)}</div></div>}
    </GlassCard>
  </div>;
}

function Kpi({ label, value, icon }: { label: string; value: string; icon: ReactNode }) { return <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--card)]/75 p-3"><div className="flex items-center gap-1.5 text-[var(--text-soft)]">{icon}<span className="text-[10px] font-semibold">{label}</span></div><p className="mt-1.5 truncate text-sm font-extrabold text-[var(--fg)]">{value}</p></div>; }
function Amount({ label, value, strong = false }: { label: ReactNode; value: string; strong?: boolean }) { return <div className={`flex items-center justify-between gap-4 ${strong ? "border-t border-[var(--border-soft)] pt-3 text-sm font-extrabold text-[var(--fg)]" : "text-[var(--text-soft)]"}`}><span>{label}</span><span className={`shrink-0 text-right ${strong ? "text-[var(--brand-primary)]" : "font-bold text-[var(--fg)]"}`}>{value}</span></div>; }
function Info({ label, value }: { label: string; value: string }) { return <div className="rounded-xl bg-[var(--surface-soft)]/50 px-3 py-2.5"><p className="text-[10px] text-[var(--text-soft)]">{label}</p><p className="mt-1 text-xs font-bold text-[var(--fg)]">{value}</p></div>; }
