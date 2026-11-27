//===========================================================================================
//apps\web\shared\base-features\rfq-center\negosiasi\components\RFQNegotiationPricingForm.tsx
//===========================================================================================

"use client";

import { BadgeCheck, Calculator, CircleDollarSign, Clock3 } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import TextInput from "@/components/ui/forms/TextInput";
import type { RFQNegotiationContext, RFQNegotiationDraft } from "../types/rfq-negotiation.types";
import { formatNegotiationMoney, parseNegotiationPrice } from "../utils/rfq-negotiation.utils";

type Props = {
  data: RFQNegotiationContext;
  draft: RFQNegotiationDraft;
  totals: { total: number; ppnAmount: number; grandTotal: number };
  onDraftChange: <K extends keyof RFQNegotiationDraft>(key: K, value: RFQNegotiationDraft[K]) => void;
  onPriceChange: (itemId: string, value: string) => void;
};

export default function RFQNegotiationPricingForm({ data, draft, totals, onDraftChange, onPriceChange }: Props) {
  return <GlassCard className="!overflow-hidden !rounded-3xl !p-0">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-soft)] bg-gradient-to-r from-[var(--brand-primary-soft)]/55 to-[var(--card)] px-5 py-4 sm:px-6"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><CircleDollarSign size={19} /></span><div><h2 className="text-sm font-extrabold">Form harga negosiasi</h2><p className="mt-0.5 text-[11px] text-[var(--text-soft)]">Gunakan harga acuan terakhir sebagai pembanding untuk putaran ini.</p></div></div><span className="rounded-full border border-[var(--border-soft)] bg-[var(--card)] px-3 py-1 text-[10px] font-bold text-[var(--text-soft)]">{data.items.length} item</span></div>
    <div className="p-4 sm:p-5">
      <div className="mb-2 hidden grid-cols-[minmax(0,1fr)_150px_200px_140px] gap-3 px-3 text-[9px] font-bold uppercase tracking-wider text-[var(--text-soft)] sm:grid"><span>Item kebutuhan</span><span className="text-right">Harga acuan terakhir</span><span className="text-right">Harga negosiasi</span><span className="text-right">Subtotal</span></div>
      <div className="space-y-2">{data.items.map((item, index) => {
        const quoted = data.rounds[0]?.items.find((entry) => entry.rfq_item_id === item.id)
          ?? data.offer.items.find((entry) => entry.rfq_item_id === item.id);
        const quantity = Number(item.quantity || 0);
        const price = parseNegotiationPrice(draft.prices[String(item.id)]);
        return <div key={item.id} className="grid gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/40 p-3 sm:grid-cols-[minmax(0,1fr)_150px_200px_140px] sm:items-center">
          <div className="flex min-w-0 items-center gap-2.5"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--brand-primary-soft)] text-[10px] font-extrabold text-[var(--brand-primary)]">{index + 1}</span><div className="min-w-0"><p className="truncate text-xs font-extrabold">{item.name}</p><p className="mt-0.5 text-[10px] text-[var(--text-soft)]">{quantity.toLocaleString("id-ID")} {item.unit_name}</p></div></div>
          <div className="flex items-center justify-between gap-2 sm:block sm:text-right"><span className="text-[10px] text-[var(--text-soft)] sm:hidden">Harga acuan terakhir</span><span className="text-xs font-semibold text-[var(--text-soft)]">{formatNegotiationMoney(quoted?.unit_price)}</span></div>
          <div className="min-w-0"><label className="mb-1 block text-[10px] font-semibold text-[var(--text-soft)] sm:sr-only">Harga negosiasi</label><TextInput aria-label={`Harga negosiasi ${item.name}`} value={draft.prices[String(item.id)] ?? ""} onChange={(value) => onPriceChange(String(item.id), value)} format="thousand" prefix="Rp" placeholder="Masukkan harga" inputMode="numeric" size="sm" className="!h-10 !rounded-xl !text-right !font-semibold tabular-nums" /></div>
          <div className="flex items-center justify-between gap-2 border-t border-[var(--border-soft)] pt-2 sm:block sm:border-0 sm:pt-0 sm:text-right"><span className="text-[10px] text-[var(--text-soft)] sm:hidden">Subtotal negosiasi</span><span className="text-xs font-extrabold tabular-nums">{formatNegotiationMoney(quantity * price)}</span></div>
        </div>;
      })}</div>

      <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(300px,.85fr)]">
        <div className="space-y-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/35 p-4"><div className="flex items-center gap-2 text-xs font-bold"><Clock3 size={15} className="text-[var(--brand-primary)]" />Komitmen revisi</div><div className="grid gap-3 sm:grid-cols-2"><TextInput label="Waktu pemenuhan (hari)" value={draft.durationDays} onChange={(value) => onDraftChange("durationDays", value)} placeholder="Contoh: 14" inputMode="numeric" iconLeft={<Clock3 size={15} />} /><TextInput label="Berlaku sampai" type="date" value={draft.validUntil} onChange={(value) => onDraftChange("validUntil", value)} iconLeft={<BadgeCheck size={15} />} /></div><label className="block"><span className="mb-1.5 block text-[11px] font-semibold text-[var(--text-soft)]">Catatan penawaran revisi</span><textarea value={draft.message} onChange={(event) => onDraftChange("message", event.target.value)} rows={3} maxLength={5000} placeholder="Jelaskan perubahan harga, ruang lingkup, atau komitmen revisi..." className="w-full resize-y rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3.5 py-3 text-sm leading-5 text-[var(--fg)] outline-none placeholder:text-[var(--text-soft)]/70 focus:border-[var(--brand-primary)] focus:ring-2 focus:ring-[var(--brand-primary)]/15" /></label></div>
        <div className="rounded-2xl border border-[var(--border-soft)] bg-gradient-to-br from-[var(--surface-soft)]/80 to-[var(--card)] p-4">
          <div className="flex items-center gap-2 text-xs font-bold"><Calculator size={15} className="text-[var(--brand-primary)]" />Ringkasan harga revisi</div>
          <div className="mt-4 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-4"><span className="text-[var(--text-soft)]">Total negosiasi</span><strong className="shrink-0 text-right tabular-nums">{formatNegotiationMoney(totals.total)}</strong></div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-2">
                <label htmlFor="negotiation-ppn" className="shrink-0 text-[var(--text-soft)]">PPN (%)</label>
                <div className="relative w-24 shrink-0">
                  <input id="negotiation-ppn" type="number" min="0" max="100" step="0.01" inputMode="decimal" value={draft.ppnRate} onChange={(event) => onDraftChange("ppnRate", event.target.value)} className="h-9 w-full appearance-none rounded-lg border border-[var(--border-soft)] bg-[var(--surface-soft)] px-2 pr-6 text-right text-xs font-semibold tabular-nums outline-none focus:border-[var(--brand-primary)] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
                  <span className="pointer-events-none absolute right-2 top-2 text-[10px] text-[var(--text-soft)]">%</span>
                </div>
              </div>
              <strong className="min-w-0 truncate text-right tabular-nums">{formatNegotiationMoney(totals.ppnAmount)}</strong>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-[var(--border-soft)] pt-3"><span className="text-sm font-extrabold">Grand Total</span><strong className="shrink-0 text-right text-sm font-extrabold tabular-nums text-[var(--brand-primary)]">{formatNegotiationMoney(totals.grandTotal)}</strong></div>
          </div>
          <p className="mt-3 text-[10px] leading-5 text-[var(--text-soft)]">Grand Total dihitung dari total negosiasi ditambah PPN.</p>
        </div>
      </div>
      <p className="mt-4 border-t border-[var(--border-soft)] pt-4 text-[10px] text-[var(--text-soft)]">Revisi tersimpan sebagai riwayat baru dan tidak mengganti penawaran awal.</p>
    </div>
  </GlassCard>;
}
