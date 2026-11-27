//apps\web\shared\base-features\rfq-center\penawaran\components\RFQOfferItemsCard.tsx
//================================================================================
import { BriefcaseBusiness } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import TextInput from "@/components/ui/forms/TextInput";
import { formatRFQOfferMoney } from "../utils/rfq-offer.utils";
import type { RFQOfferRFQ } from "../types/rfq-offer.types";

type Props = {
  rfq: RFQOfferRFQ;
  itemPrices: Record<string, string>;
  onItemPriceChange: (itemId: string, value: string) => void;
};

export default function RFQOfferItemsCard({ rfq, itemPrices, onItemPriceChange }: Props) {
  const items = (rfq.items ?? []).filter((item) => item.item_type === "jasa");
  if (!items.length) return null;

  return (
    <GlassCard className="!overflow-hidden !rounded-3xl !p-0">
      <div className="p-5 sm:p-6">
        <FormSection title="Rincian harga jasa" subtitle="Isi harga untuk setiap item pekerjaan atau jasa yang diminta dalam RFQ." icon={BriefcaseBusiness} iconVariant="primary" variant="bold" divider={false}>
          <div className="mt-4 divide-y divide-[var(--border-soft)] overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--card)]">
            <div className="hidden grid-cols-[minmax(0,1fr)_110px_minmax(170px,.45fr)_minmax(150px,.4fr)] gap-4 bg-[var(--surface-soft)]/65 px-4 py-2 text-[9px] font-bold uppercase tracking-wider text-[var(--text-soft)] sm:grid"><span>Item pekerjaan</span><span>Jumlah</span><span>Harga satuan</span><span className="text-right">Total harga</span></div>
            {items.map((item, index) => {
              const id = String(item.id);
              const quantity = Number(item.quantity || 0);
              const unitPrice = Number(String(itemPrices[id] ?? "").replace(/\D/g, "")) || 0;
              return (
                <div key={id} className="grid gap-3 p-3 sm:grid-cols-[minmax(0,1fr)_110px_minmax(170px,.45fr)_minmax(150px,.4fr)] sm:items-center sm:gap-4 sm:px-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--brand-primary-soft)] text-xs font-extrabold text-[var(--brand-primary)]">{index + 1}</span>
                    <span className="min-w-0"><strong className="block truncate text-sm text-[var(--fg)]">{item.name}</strong>{item.brand_name && <span className="text-xs text-[var(--text-soft)]">Merek: {item.brand_name}</span>}</span>
                  </div>
                  <span className="text-sm font-semibold tabular-nums text-[var(--fg)]">{quantity.toLocaleString("id-ID", { maximumFractionDigits: 2 })} <span className="text-xs text-[var(--text-soft)]">{item.unit_name || "unit"}</span></span>
                  <TextInput aria-label={`Harga satuan untuk ${item.name}`} value={itemPrices[id] ?? ""} onChange={(value) => onItemPriceChange(id, value)} format="thousand" prefix="Rp" placeholder="0" inputMode="numeric" size="sm" className="!h-10 !rounded-xl !text-right !font-semibold tabular-nums" />
                  <strong className="text-right text-sm font-extrabold tabular-nums text-[var(--fg)]">{formatRFQOfferMoney(quantity * unitPrice)}</strong>
                </div>
              );
            })}
          </div>
        </FormSection>
      </div>
    </GlassCard>
  );
}
