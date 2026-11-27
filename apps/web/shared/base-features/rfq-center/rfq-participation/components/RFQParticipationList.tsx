//==============================================================================================
//apps\web\shared\base-features\rfq-center\rfq-participation\components\RFQParticipationList.tsx
//==============================================================================================

import Link from "next/link";
import { ArrowRight, Building2, Eye, Image as ImageIcon, MapPin, Package, PencilLine, Store } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatusPill from "@/components/ui/common/StatusPill";
import type { RFQParticipationRecord } from "../types/rfq-participation.types";
import { formatRFQParticipationDate, formatRFQParticipationMoney, offerStatusPresentation, rfqLifecyclePresentation } from "../utils/rfq-participation.utils";
import { resolveRFQAttachmentUrl } from "../../penawaran/utils/rfq-offer.utils";
import { ownerLogoHref, unitLogoHref } from "../../rfq-marketplace/utils/rfq-marketplace.utils";

type Props = {
  items: RFQParticipationRecord[];
  hasRecords: boolean;
  loading: boolean;
  detailHref: (rfqId: string) => string;
  reviewHref: (rfqId: string) => string;
  editHref: (rfqId: string) => string;
  marketplaceHref: (rfqId: string) => string;
};

export default function RFQParticipationList({ items, hasRecords, loading, detailHref, reviewHref, editHref, marketplaceHref }: Props) {
  if (loading) return <GlassCard className="!rounded-3xl !p-8 text-center text-sm text-[var(--text-soft)]">Memuat RFQ yang Anda ikuti...</GlassCard>;
  if (!items.length) return <GlassCard className="!rounded-3xl !p-10 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[var(--surface-soft)] text-[var(--text-soft)]"><Package size={22} /></span><h3 className="mt-4 font-bold">{hasRecords ? "Tidak ada RFQ untuk filter ini" : "Belum ada RFQ yang diikuti"}</h3><p className="mx-auto mt-1 max-w-md text-sm leading-6 text-[var(--text-soft)]">{hasRecords ? "Coba pilih status lain atau ubah kata kunci pencarian." : "RFQ yang Anda ikuti di marketplace akan tercatat di sini, termasuk sebelum penawaran dikirim."}</p>{!hasRecords && <Link href="/rfq-center" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-xs font-bold text-[var(--primary-foreground)] transition hover:brightness-110">Jelajahi RFQ marketplace <ArrowRight size={14} /></Link>}</GlassCard>;

  return <section className="space-y-3" aria-label="Riwayat RFQ yang diikuti">
    {items.map((record) => {
      const offerStatus = offerStatusPresentation(record);
      const rfqStatus = rfqLifecyclePresentation(record);
      const active = record.isOpen;
      const hasOffer = Boolean(record.offerId);
      const canUpdate = active && hasOffer && record.offerStatus === "SUBMITTED" && record.latestRoundStatus !== "PROPOSED";
      return <GlassCard key={record.rfqId} className="!rounded-3xl !p-3.5 sm:!p-4">
        <div className="flex items-stretch gap-3 sm:gap-4">
          <div className="relative min-h-[144px] w-[136px] shrink-0 overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] sm:min-h-[152px] sm:w-44">
            <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-[var(--brand-primary-soft)]/70 to-[var(--surface-soft)] text-[var(--brand-primary)]"><ImageIcon size={22} /></div>
            {record.coverImageUrl && <img src={resolveRFQAttachmentUrl(record.coverImageUrl)} alt={record.coverImageName || `Foto acuan ${record.title}`} onError={(event) => { event.currentTarget.style.display = "none"; }} className="absolute inset-0 h-full w-full object-cover" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="mb-1.5 flex flex-wrap items-center gap-1.5"><span className="rounded-md bg-[var(--brand-primary-soft)] px-2 py-1 font-mono text-[9px] font-bold text-[var(--brand-primary)]">{record.reference}</span><StatusPill color={offerStatus.color} label={`${record.offerId ? "Penawaran" : "Ikuti"} · ${offerStatus.label}`} size="xs" /><StatusPill color={rfqStatus.color} label={`RFQ · ${rfqStatus.label}`} size="xs" /></div>
                <div className="mb-1.5 flex min-w-0 items-center gap-2" aria-label="Identitas pembuat RFQ">
                  <span className="grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-lg border border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--brand-primary)]">
                    {record.ownerLogoUrl ? <img src={ownerLogoHref(record.ownerLogoUrl, record.ownerType)} alt="" className="h-full w-full object-contain" /> : record.ownerType === "TENANT" ? <Store size={14} /> : <Building2 size={14} />}
                  </span>
                  <span className="min-w-0 truncate text-[11px] font-bold text-[var(--fg)]">{record.ownerName}</span>
                </div>
                {record.requestingUnitName && <div className="mb-1.5 flex min-w-0 items-center gap-1.5 pl-1 text-[10px] text-[var(--text-soft)]">
                  <span className="shrink-0">Unit Usaha</span>
                  <span className="grid h-6 w-6 shrink-0 place-items-center overflow-hidden rounded-md border border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--brand-primary)]">
                    {record.requestingUnitLogo ? <img src={unitLogoHref(record.requestingUnitLogo)} alt="" className="h-full w-full object-contain" /> : <Building2 size={12} />}
                  </span>
                  <strong className="truncate font-bold text-[var(--brand-primary)]">{record.requestingUnitName}</strong>
                </div>}
                <h3 className="line-clamp-1 text-sm font-extrabold tracking-tight sm:text-base">{record.title}</h3>
                <p className="mt-1 flex flex-wrap items-center gap-x-1 gap-y-1 text-[10px] text-[var(--text-soft)]"><MapPin size={12} className="text-[var(--brand-primary)]" />{record.location}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[9px] font-semibold text-[var(--text-soft)]">{hasOffer ? record.currentTotalLabel : "Partisipasi"}</p>
                <p className="text-sm font-extrabold text-[var(--brand-primary)]">{hasOffer && record.currentTotal != null ? formatRFQParticipationMoney(record.currentTotal) : "Belum ditawar"}</p>
                {record.latestRoundNumber && record.initialGrandTotal != null && <p className="text-[9px] text-[var(--text-soft)]">Awal: {formatRFQParticipationMoney(record.initialGrandTotal)}</p>}
              </div>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-[var(--text-soft)]">
              <span>{record.procurementType === "both" ? "Barang & jasa" : record.procurementType === "jasa" ? "Jasa" : "Barang"}</span><span>·</span><span>{record.procurementMethod === "tender" ? "Tender" : "Negosiasi"}</span><span>·</span><span>{hasOffer ? `${record.durationDays} hari` : "Belum ditawar"}</span><span>·</span><span>Tenggat {formatRFQParticipationDate(record.deadline)}</span>
            </div>
            {(record.latestRoundStatus === "PROPOSED" || record.latestRoundStatus === "ACCEPTED") && <p className={`mt-1 text-[10px] font-semibold ${record.latestRoundStatus === "ACCEPTED" ? "text-emerald-700" : "text-amber-700"}`}>{record.latestRoundStatus === "ACCEPTED" ? `Disepakati ${formatRFQParticipationDate(record.latestAcceptedAt)}` : record.latestRoundProposerType === "OWNER" ? "Menunggu tanggapan Anda" : "Menunggu persetujuan penyelenggara"}</p>}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-soft)] pt-2">
              <p className="text-[9px] text-[var(--text-soft)]">{hasOffer ? `Dikirim ${formatRFQParticipationDate(record.submittedAt)}` : `Diikuti ${formatRFQParticipationDate(record.followedAt)}`}</p>
              {active && !hasOffer ? <Link href={detailHref(record.rfqId)} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-3 py-2 text-[10px] font-bold text-[var(--primary-foreground)] hover:brightness-110">Ajukan penawaran <ArrowRight size={13} /></Link>
                : hasOffer ? <div className="flex flex-wrap items-center gap-1.5"><Link href={reviewHref(record.rfqId)} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-soft)] bg-[var(--card)] px-3 py-2 text-[10px] font-bold text-[var(--fg)] transition hover:border-[var(--brand-primary)]/40 hover:text-[var(--brand-primary)]"><Eye size={13} />Tinjau</Link>{canUpdate && <Link href={editHref(record.rfqId)} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-3 py-2 text-[10px] font-bold text-[var(--primary-foreground)] transition hover:brightness-110"><PencilLine size={13} />Edit</Link>}</div>
                  : active ? <Link href={marketplaceHref(record.rfqId)} className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--text-soft)] hover:text-[var(--brand-primary)]">Lihat RFQ <ArrowRight size={13} /></Link>
                    : <span className="text-[10px] font-medium text-[var(--text-soft)]">Tidak menerima perubahan.</span>}
            </div>
          </div>
        </div>
      </GlassCard>;
    })}
  </section>;
}

