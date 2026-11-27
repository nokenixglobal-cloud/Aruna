//====================================================================
//apps\web\app\(public)\tenan-unit\_components\StoreProductSection.tsx
//====================================================================

"use client";

import ProductGrid from "@/components/public/product/ProductGrid";
import GlassCard from "@/components/ui/cards/GlassCard";
import IconWrapper from "@/components/ui/common/IconWrapper";
import { PackageOpen } from "lucide-react";
import type { PublicStoreProduct } from "../_types/store.types";

export default function StoreProductSection({ products }: { products: PublicStoreProduct[] }) {
  return (
    <section>
      <GlassCard className="!rounded-3xl !p-4 sm:!p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <IconWrapper icon={PackageOpen} variant="primary" size={19} className="!h-10 !w-10 !rounded-2xl" />
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--brand-primary)]">Koleksi etalase</p>
              <h2 className="mt-1 text-xl font-extrabold text-[var(--fg)]">Semua produk</h2>
            </div>
          </div>
          <span className="shrink-0 text-sm text-[var(--text-soft)]">{products.length} produk</span>
        </div>
        {products.length ? (
          <ProductGrid products={products as any} />
        ) : (
          <div className="rounded-2xl border border-dashed border-[var(--border-soft)] px-5 py-14 text-center text-sm text-[var(--text-soft)]">
            Etalase ini belum memiliki produk yang dipublikasikan.
          </div>
        )}
      </GlassCard>
    </section>
  );
}
