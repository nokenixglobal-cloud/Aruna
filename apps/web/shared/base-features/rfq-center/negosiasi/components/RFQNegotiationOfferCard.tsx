//=========================================================================================
//apps\web\shared\base-features\rfq-center\negosiasi\components\RFQNegotiationOfferCard.tsx
//=========================================================================================

"use client";

import type { ReactNode } from "react";
import { Building2, CalendarDays, Clock3, FileText, Wallet } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import { resolveRFQAttachmentUrl } from "../../penawaran/utils/rfq-offer.utils";
import type { RFQNegotiationContext } from "../types/rfq-negotiation.types";
import { formatNegotiationDate, formatNegotiationMoney } from "../utils/rfq-negotiation.utils";

export default function RFQNegotiationOfferCard({ data }: { data: RFQNegotiationContext }) {
  const { rfq, offer } = data;
  return <GlassCard className="!overflow-hidden !rounded-3xl !p-0">
    <div className="bg-gradient-to-br from-[var(--brand-primary-soft)]/75 via-[var(--card)] to-[var(--surface-soft)] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3"><span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-2xl bg-[var(--card)] text-[var(--brand-primary)] shadow-sm">{offer.bidder_logo_url ? <img src={resolveRFQAttachmentUrl(offer.bidder_logo_url)} alt="" className="h-full w-full object-contain" /> : <Building2 size={20} />}</span><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--brand-primary)]">Supplier {offer.bidder_type === "COMPANY" ? "Company" : "Tenant"}</p><h2 className="mt-1 truncate text-base font-extrabold sm:text-lg">{offer.bidder_display_name}</h2><p className="mt-1 text-xs text-[var(--text-soft)]">Penawaran awal · {formatNegotiationDate(offer.submitted_at, true)}</p></div></div>
        <span className="rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 text-[11px] font-bold text-violet-700">Metode Negosiasi</span>
      </div>
      <div className="mt-5 rounded-2xl border border-[var(--border-soft)] bg-[var(--card)]/75 p-4"><div className="flex items-center gap-2"><FileText size={15} className="text-[var(--brand-primary)]" /><p className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-soft)]">RFQ {rfq.internal_reference}</p></div><h3 className="mt-1 text-sm font-extrabold">{rfq.title}</h3><p className="mt-1 line-clamp-2 text-xs leading-5 text-[var(--text-soft)]">{offer.message}</p></div>
      <div className="mt-3 grid gap-2 sm:grid-cols-3"><Metric icon={<Wallet size={15} />} label="Nilai penawaran awal" value={formatNegotiationMoney(offer.grand_total)} /><Metric icon={<Clock3 size={15} />} label="Waktu pemenuhan" value={`${offer.duration_days} hari`} /><Metric icon={<CalendarDays size={15} />} label="Berlaku sampai" value={formatNegotiationDate(offer.valid_until)} /></div>
    </div>
  </GlassCard>;
}

function Metric({ icon, label, value }: { icon: ReactNode; label: string; value: string }) { return <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--card)]/75 p-3"><div className="flex items-center gap-1.5 text-[var(--text-soft)]">{icon}<span className="text-[10px] font-semibold">{label}</span></div><p className="mt-1.5 truncate text-xs font-extrabold text-[var(--fg)]">{value}</p></div>; }
