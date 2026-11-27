//========================================================
// apps/web/components/public/product/LiveSalesWidget.tsx
//========================================================

"use client";

import { useEffect, useState } from "react";
import { Eye, ShoppingBag } from "lucide-react";
import { apiFetch } from "@/lib/fetcher";

type Props = {
  productId?: string;
  productSource?: "PRODUCT" | "ASSEMBLED";
};

type Activity = {
  sold_count: number;
  total_views: number;
  recent_views: number;
  views_window_minutes: number;
};

export default function LiveSalesWidget({
  productId,
  productSource = "PRODUCT",
}: Props) {
  const [activity, setActivity] = useState<Activity | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!productId) return;
    let active = true;
    const fetchActivity = async () => {
      try {
        const params = new URLSearchParams({ productSource });
        const response = await apiFetch(
          `/marketplace/product-recommendation/activity/${encodeURIComponent(productId)}?${params}`,
          { cache: "no-store" },
        );
        if (!response.ok) throw new Error("Gagal mengambil aktivitas produk");
        const result = await response.json();
        if (!active) return;
        setActivity({
          sold_count: Number(result?.sold_count ?? 0),
          total_views: Number(result?.total_views ?? 0),
          recent_views: Number(result?.recent_views ?? 0),
          views_window_minutes: Number(result?.views_window_minutes ?? 30),
        });
        setFailed(false);
      } catch {
        if (active) setFailed(true);
      }
    };

    void fetchActivity();
    const timer = window.setInterval(fetchActivity, 30_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [productId, productSource]);

  if (!productId) return null;
  const displayValue = (value?: number) =>
    value === undefined ? "—" : value.toLocaleString("id-ID");
  const hasRecentViews = (activity?.recent_views ?? 0) > 0;

  return (
    <section className="overflow-hidden rounded-[28px] border border-[var(--border-soft)] bg-[var(--card)] p-6 shadow-sm transition-all duration-300">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
          <ShoppingBag size={20} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-[var(--fg)]">Aktivitas Produk</h3>
          <p className="mt-1 text-sm text-[var(--text-soft)]">Ringkasan dari pesanan dan kunjungan tercatat</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
          <div className="flex items-center gap-2 text-xs text-[var(--text-soft)]"><ShoppingBag size={13} />Terjual</div>
          <p className="mt-2 text-2xl font-bold text-[var(--fg)]">{displayValue(activity?.sold_count)}</p>
          <p className="mt-1 text-[10px] text-[var(--text-soft)]">Pesanan dibayar</p>
        </div>
        <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
          <div className="flex items-center gap-2 text-xs text-[var(--text-soft)]"><Eye size={13} />Total dilihat</div>
          <p className="mt-2 text-2xl font-bold text-[var(--brand-primary)]">{displayValue(activity?.total_views)}</p>
          <p className="mt-1 text-[10px] text-[var(--text-soft)]">Semua kunjungan tercatat</p>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-[var(--brand-primary)]/30 bg-[var(--brand-primary-soft)] p-4">
        <p className="text-sm font-semibold text-[var(--fg)]">
          {failed ? "Aktivitas belum dapat dimuat" : hasRecentViews ? "Ada kunjungan terbaru pada produk ini" : "Belum ada kunjungan terbaru"}
        </p>
        <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
          {failed
            ? "Coba muat ulang halaman untuk melihat data aktivitas."
            : `Kunjungan 30 menit terakhir: ${displayValue(activity?.recent_views)}. Menghitung sesi yang dikenal atau hit kunjungan lama yang belum memiliki ID sesi.`}
        </p>
      </div>
    </section>
  );
}
