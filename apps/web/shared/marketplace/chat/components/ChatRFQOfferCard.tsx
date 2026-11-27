"use client";

import { BriefcaseBusiness, CalendarDays, FileText, Wallet } from "lucide-react";
import type { ChatRFQOfferContext } from "../types/chat.types";

const money = (value: number) => `Rp ${Number(value || 0).toLocaleString("id-ID", { maximumFractionDigits: 2 })}`;

function dateLabel(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export default function ChatRFQOfferCard({ context }: { context: ChatRFQOfferContext }) {
  const shownItems = context.items.slice(0, 3);
  return (
    <section className="mt-2 w-[min(100%,440px)] overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] text-[var(--fg)] shadow-md">
      <div className="flex items-start gap-3 border-b border-[var(--border-soft)] bg-gradient-to-r from-[var(--brand-primary-soft)]/70 to-[var(--surface-soft)] px-3.5 py-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]"><BriefcaseBusiness size={17} /></span>
        <div className="min-w-0 flex-1">
          <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-[var(--brand-primary)]">Ringkasan penawaran RFQ</p>
          <h3 className="mt-0.5 line-clamp-2 text-sm font-bold leading-5">{context.rfq.title}</h3>
          {context.rfq.reference && <p className="mt-0.5 text-[10px] font-medium text-[var(--text-soft)]">Ref. {context.rfq.reference}</p>}
        </div>
      </div>

      <div className="space-y-3 p-3.5">
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="min-w-0 truncate text-[var(--text-soft)]">Penawaran dari <strong className="text-[var(--fg)]">{context.offer.bidder_name}</strong></span>
          <span className="shrink-0 rounded-full bg-[var(--surface-soft)] px-2 py-1 text-[9px] font-bold text-[var(--text-soft)]">{context.offer.bidder_type || "Supplier"}</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-[var(--surface-soft)] px-3 py-2">
            <p className="flex items-center gap-1.5 text-[9px] font-semibold text-[var(--text-soft)]"><Wallet size={12} /> Total penawaran</p>
            <p className="mt-1 text-sm font-extrabold text-[var(--brand-primary)]">{money(context.offer.grand_total)}</p>
            <p className="mt-0.5 text-[9px] text-[var(--text-soft)]">Termasuk PPN {Number(context.offer.ppn_rate || 0)}%</p>
          </div>
          <div className="rounded-xl bg-[var(--surface-soft)] px-3 py-2">
            <p className="flex items-center gap-1.5 text-[9px] font-semibold text-[var(--text-soft)]"><CalendarDays size={12} /> Pemenuhan</p>
            <p className="mt-1 text-sm font-bold">{context.offer.duration_days || 0} hari</p>
            <p className="mt-0.5 text-[9px] text-[var(--text-soft)]">Diajukan {dateLabel(context.offer.submitted_at)}</p>
          </div>
        </div>

        {shownItems.length > 0 && (
          <div className="overflow-hidden rounded-xl border border-[var(--border-soft)]">
            <div className="flex items-center gap-1.5 border-b border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-2 text-[9px] font-bold uppercase tracking-wide text-[var(--text-soft)]"><FileText size={12} /> Isi penawaran</div>
            {shownItems.map((item) => (
              <div key={`${item.number}-${item.name}`} className="flex items-center justify-between gap-3 border-b border-[var(--border-soft)] px-3 py-2 last:border-b-0">
                <div className="min-w-0"><p className="truncate text-[10px] font-semibold">{item.number}. {item.name}</p><p className="mt-0.5 text-[9px] text-[var(--text-soft)]">{Number(item.quantity || 0).toLocaleString("id-ID")} {item.unit || "unit"} × {money(item.unit_price)}</p></div>
                <p className="shrink-0 text-[10px] font-bold">{money(item.total)}</p>
              </div>
            ))}
            {context.items.length > shownItems.length && <p className="bg-[var(--surface-soft)] px-3 py-1.5 text-[9px] font-medium text-[var(--text-soft)]">+{context.items.length - shownItems.length} item lainnya</p>}
          </div>
        )}
      </div>
      <p className="border-t border-[var(--border-soft)] px-3.5 py-2 text-[9px] leading-4 text-[var(--text-soft)]">{context.caption || "Percakapan ini terkait penawaran RFQ di atas."}</p>
    </section>
  );
}
