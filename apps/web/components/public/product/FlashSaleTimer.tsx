//======================================================
// apps\web\components\public\product\FlashSaleTimer.tsx
//======================================================

"use client";

import { useEffect, useState } from "react";
import { Clock3, Flame } from "lucide-react";
import { getActiveProductPromotion, type ProductPromotionSource } from "@/lib/product-promotion";

export default function FlashSaleTimer({ product }: { product?: ProductPromotionSource | null }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const promotion = getActiveProductPromotion(product, now);
  if (!promotion) return null;

  const remaining = Math.max(0, Math.ceil((promotion.endsAt - now) / 1000));
  const hours = Math.floor(remaining / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const seconds = remaining % 60;
  const pad = (value: number) => String(value).padStart(2, "0");

  return (
    <section className="relative w-full overflow-hidden rounded-[28px] border border-rose-200/70 bg-[var(--card)] p-5 shadow-sm transition-all duration-300 dark:border-rose-400/15 sm:p-6">
      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-rose-500 opacity-10 blur-3xl" />
      <div className="relative space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-orange-500 text-white shadow-lg"><Flame size={20} /></span>
            <div><h3 className="text-lg font-bold text-[var(--fg)]">Flash Sale</h3><p className="mt-1 text-sm text-[var(--text-soft)]">Promo berakhir dalam</p></div>
          </div>
          <span className="rounded-2xl bg-rose-600 px-3 py-2 text-sm font-bold text-white shadow-sm">-{promotion.discountPercent}%</span>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <TimeBox label="Jam" value={pad(hours)} />
          <TimeBox label="Menit" value={pad(minutes)} />
          <TimeBox label="Detik" value={pad(seconds)} />
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-rose-200/70 bg-[var(--surface-soft)] px-4 py-3 dark:border-rose-400/15">
          <Clock3 size={17} className="shrink-0 text-rose-600 dark:text-rose-300" />
          <p className="text-sm text-[var(--fg)]">Harga promo berlaku sampai waktu di atas. Harga checkout mengikuti promo yang aktif.</p>
        </div>
      </div>
    </section>
  );
}

function TimeBox({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-3 transition-all sm:p-4"><p className="text-2xl font-extrabold tabular-nums text-[var(--brand-primary)]">{value}</p><p className="mt-1 text-xs text-[var(--text-soft)]">{label}</p></div>;
}
