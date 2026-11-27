import { Calculator } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import TextInput from "@/components/ui/forms/TextInput";
import type { RFQOfferRFQ } from "../types/rfq-offer.types";
import { calculateRFQOfferTax, calculateRFQOfferTotal, formatRFQOfferMoney, spellRFQOfferRupiah } from "../utils/rfq-offer.utils";

export default function RFQOfferSummaryCard({ rfq, itemPrices, itemQuantities, ppnRate, taxTreatment, onPPNRateChange }: {
  rfq: RFQOfferRFQ;
  itemPrices: Record<string, string>;
  itemQuantities: Record<string, string>;
  ppnRate: string;
  taxTreatment: string;
  onPPNRateChange: (value: string) => void;
}) {
  const total = calculateRFQOfferTotal(rfq.items ?? [], itemPrices, itemQuantities);
  const taxEnabled = taxTreatment === "include_tax" || taxTreatment === "exclude_tax";
  const rate = taxEnabled ? Number(ppnRate.replace(",", ".")) || 0 : 0;
  const { amount, grandTotal } = calculateRFQOfferTax(total, rate, taxTreatment === "include_tax");

  return <GlassCard className="!overflow-hidden !rounded-3xl !p-0">
    <div className="p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><Calculator size={18} /></span>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold tracking-tight text-[var(--fg)]">Ringkasan nilai penawaran</h2>
          <p className="text-sm leading-6 text-[var(--text-soft)]">Total barang dan jasa digabung, lalu PPN dihitung sesuai ketentuan RFQ.</p>
        </div>
      </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(320px,.8fr)]">
          <div className="flex min-h-[145px] flex-col justify-between rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-4 sm:p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-soft)]">Terbilang</p>
            <p className="mt-3 text-sm font-semibold leading-6 text-[var(--fg)]">{spellRFQOfferRupiah(grandTotal)}</p>
            <p className="mt-2 text-[11px] leading-5 text-[var(--text-soft)]">Nilai dalam kata mengikuti Grand Total penawaran.</p>
          </div>
          <div className="space-y-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-4 text-sm"><span className="font-semibold text-[var(--text-soft)]">Total Penawaran</span><strong className="text-right font-bold tabular-nums text-[var(--fg)]">{formatRFQOfferMoney(total)}</strong></div>
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(150px,.8fr)_minmax(120px,.8fr)] items-center gap-2">
              <span className="text-sm font-semibold text-[var(--text-soft)]">PPN</span>
              <TextInput aria-label="Persentase PPN" value={ppnRate} onChange={onPPNRateChange} format="decimal2" inputMode="decimal" suffix="%" placeholder={taxEnabled ? "0,00" : "Tidak diatur"} size="sm" disabled={!taxEnabled} className="!h-10 !rounded-xl !text-right tabular-nums" />
              <strong className="text-right text-sm font-bold tabular-nums text-[var(--fg)]">{taxEnabled ? formatRFQOfferMoney(amount) : "—"}</strong>
            </div>
            <div className="flex items-center justify-between gap-4 text-[10px] text-[var(--text-soft)]"><span>{!taxEnabled ? "PPN tidak dicantumkan pada RFQ" : taxTreatment === "include_tax" ? "PPN termasuk harga" : "PPN di luar harga"}</span><span>{taxEnabled ? "Perhitungan otomatis" : "Tidak dikenakan PPN"}</span></div>
            <div className="flex items-center justify-between gap-4 border-t border-[var(--border-soft)] pt-3 text-sm"><span className="font-extrabold text-[var(--fg)]">Grand Total</span><strong className="text-right text-lg font-extrabold tabular-nums text-[var(--brand-primary)]">{formatRFQOfferMoney(grandTotal)}</strong></div>
          </div>
        </div>
    </div>
  </GlassCard>;
}
