//=========================================================================================
//apps\web\shared\base-features\rfq-center\penawaran-masuk\components\IncomingOfferList.tsx
//=========================================================================================
"use client";

import { Building2, CheckCircle2, Image as ImageIcon, PackageCheck } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import type { IncomingOffer } from "../types/incoming-offers.types";
import { formatIncomingOfferDate, formatIncomingOfferMoney, incomingOfferDisplayStatus, incomingOfferPricingLabel } from "../utils/incoming-offers.utils";
import { resolveRFQAttachmentUrl } from "../../penawaran/utils/rfq-offer.utils";

type Props = { offers: IncomingOffer[]; rfqAttachments?: Array<{ rfq_item_id?: string | null; file_kind?: string; file_url: string; original_name?: string }>; selectedId: string | null; onSelect: (id: string) => void };

export default function IncomingOfferList({ offers, rfqAttachments = [], selectedId, onSelect }: Props) {
  if (!offers.length) return <GlassCard className="!rounded-3xl !p-8 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><PackageCheck size={24} /></span><h2 className="mt-4 text-base font-bold">Belum ada penawaran masuk</h2><p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-[var(--text-soft)]">Penawaran supplier akan muncul di sini setelah mereka mengirimkannya.</p></GlassCard>;
  return <section className="space-y-3" aria-label="Daftar penawaran dari supplier">
    {offers.map((offer, index) => {
      const status = incomingOfferDisplayStatus(offer);
      const selected = offer.id === selectedId;
      const offerImage = offer.attachments.find((file) => file.file_kind === "image" && file.rfq_item_id) ?? offer.attachments.find((file) => file.file_kind === "image");
      const primaryItemId = String(offer.items[0]?.rfq_item_id ?? "");
      const referenceImage = rfqAttachments.find((file) => file.file_kind === "image" && primaryItemId && String(file.rfq_item_id ?? "") === primaryItemId) ?? rfqAttachments.find((file) => file.file_kind === "image");
      const photo = offerImage ?? referenceImage;
      return <button key={offer.id} type="button" onClick={() => onSelect(offer.id)} aria-pressed={selected} className={`w-full rounded-2xl text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/40 ${selected ? "ring-2 ring-[var(--brand-primary)]/55" : "hover:-translate-y-0.5"}`}>
        <GlassCard className={`!rounded-3xl !p-3.5 sm:!p-4 ${selected ? "!bg-[var(--brand-primary-soft)]/35" : ""}`}>
          <div className="flex items-stretch gap-3 sm:gap-4">
            <div className="relative min-h-[144px] w-[136px] shrink-0 overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] sm:min-h-[152px] sm:w-44">{photo ? <><ImageIcon size={17} className="absolute inset-0 m-auto text-[var(--brand-primary)]" /><img src={resolveRFQAttachmentUrl(photo.file_url)} alt={photo.original_name || `Foto item penawaran ${index + 1}`} onError={(event) => { event.currentTarget.style.display = "none"; }} className="absolute inset-0 h-full w-full object-cover" /></> : <div className="grid h-full min-h-[144px] place-items-center bg-gradient-to-br from-[var(--brand-primary-soft)] to-[var(--surface-soft)] text-[var(--brand-primary)] sm:min-h-[152px]"><ImageIcon size={17} /></div>}</div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-lg border border-[var(--border-soft)] bg-[var(--card)] text-[var(--brand-primary)]">{offer.bidder_logo_url ? <img src={resolveRFQAttachmentUrl(offer.bidder_logo_url)} alt="" className="h-full w-full object-contain" /> : <Building2 size={14} />}</span>
                  <div className="min-w-0"><h3 className="truncate text-xs font-extrabold text-[var(--fg)]">{offer.bidder_display_name}</h3><p className="mt-0.5 truncate text-[10px] text-[var(--text-soft)]">{offer.bidder_type === "COMPANY" ? "Company" : "Tenant"} · {formatIncomingOfferDate(offer.submitted_at, true)}</p></div>
                </div>
                <span className={`shrink-0 rounded-full border px-2 py-1 text-[9px] font-bold ${status.className}`}>{status.label}</span>
              </div>
              <div className="mt-2 flex flex-wrap items-end justify-between gap-x-2 gap-y-1">
                <div className="min-w-0"><span className={`inline-flex max-w-full rounded-full px-2 py-0.5 text-[9px] font-bold ${offer.negotiation?.status === "ACCEPTED" ? "bg-emerald-500/10 text-emerald-700" : offer.negotiation ? "bg-violet-500/10 text-violet-700" : "bg-slate-500/10 text-slate-600"}`}>{incomingOfferPricingLabel(offer)}</span><p className="mt-1 truncate text-[10px] text-[var(--text-soft)]">{offer.items.length} item · {offer.attachments.length} lampiran · {offer.duration_days} hari</p></div>
                <strong className="shrink-0 text-xs font-extrabold text-[var(--brand-primary)]">{formatIncomingOfferMoney(offer.grand_total)}</strong>
              </div>
              {String(offer.status).toUpperCase() === "ACCEPTED" && <p className="mt-1 inline-flex items-center gap-1 text-[9px] font-bold text-emerald-700"><CheckCircle2 size={11} />Penawaran terpilih</p>}
            </div>
          </div>
        </GlassCard>
      </button>;
    })}
  </section>;
}
