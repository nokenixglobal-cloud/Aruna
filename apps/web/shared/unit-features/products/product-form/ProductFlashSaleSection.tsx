"use client";

import { CalendarClock, Flame } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import TextInput from "@/components/ui/forms/TextInput";
import DatePicker from "@/components/ui/forms/DatePicker";

type Props = {
  regularPrice: number | string;
  salePrice: number | string;
  startsAt: string;
  endsAt: string;
  onSalePriceChange: (value: string) => void;
  onStartsAtChange: (value: string) => void;
  onEndsAtChange: (value: string) => void;
};

export default function ProductFlashSaleSection({
  regularPrice,
  salePrice,
  startsAt,
  endsAt,
  onSalePriceChange,
  onStartsAtChange,
  onEndsAtChange,
}: Props) {
  const original = Number(String(regularPrice).replace(/,/g, ""));
  const sale = Number(String(salePrice).replace(/,/g, ""));
  const discount = original > sale && sale > 0 ? Math.round((1 - sale / original) * 100) : 0;

  return (
    <GlassCard className="overflow-hidden rounded-3xl border border-rose-200/70 bg-gradient-to-br from-rose-50/70 via-[var(--card)] to-orange-50/40 p-5 shadow-sm dark:border-rose-400/15 dark:from-rose-500/5 dark:to-orange-500/5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="rounded-xl bg-rose-500/10 p-2.5 text-rose-600 dark:text-rose-300"><Flame size={19} /></span>
        <div>
          <h2 className="font-bold text-[var(--fg)]">Flash Sale <span className="text-xs font-medium text-[var(--text-soft)]">(opsional)</span></h2>
          <p className="mt-1 text-sm text-[var(--text-soft)]">Isi harga promo dan jadwalnya. Timer hanya tampil selama promo aktif.</p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <TextInput label="Harga promo" value={salePrice} placeholder="Rp, 10.000" format="thousand" inputMode="numeric" className="text-right" onChange={(value) => onSalePriceChange(String(value))} />
        <DatePicker label="Mulai promo" value={startsAt} onChange={(value) => onStartsAtChange(value || "")} placeholder="Pilih tanggal mulai" />
        <DatePicker label="Akhir promo" value={endsAt} minDate={startsAt ? new Date(`${startsAt}T00:00:00`) : undefined} onChange={(value) => onEndsAtChange(value || "")} placeholder="Pilih tanggal akhir" />
      </div>

      {salePrice && <div className="mt-4 flex items-center gap-2 text-xs text-[var(--text-soft)]"><CalendarClock size={14} />{discount > 0 ? `Diskon ${discount}% dari harga normal.` : "Harga promo harus lebih rendah dari harga normal."}</div>}
    </GlassCard>
  );
}
