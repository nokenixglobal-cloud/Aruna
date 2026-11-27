//==================================================
// apps\web\app\(public)\products\ProductsClient.tsx
//==================================================

"use client";

import HeroBanner from "@/components/public/hero/HeroBanner";
import ProductGrid from "@/components/public/product/ProductGrid";
import ProductsDiscoverySections from "@/components/public/product/ProductsDiscoverySections";
import ProductSectionHeading from "@/components/public/product/ProductSectionHeading";

export default function ProductsClient() {

  return (
    <div className="min-h-screen bg-[var(--surface)] text-[var(--fg)] transition-colors duration-300">

      {/* ================= HERO ================= */}
      <section className="border-b border-[var(--border-soft)] bg-[var(--card)] transition-colors">
        <HeroBanner />
      </section>

      {/* ================= MAIN ================= */}
      <main className="mx-auto w-full max-w-[1600px] space-y-5 px-2 pb-24 pt-2 text-[var(--fg)] sm:px-4 lg:px-6">
        <ProductsDiscoverySections />
        <section className="space-y-3">
          <ProductSectionHeading
            kind="all"
            title="Semua Produk"
            subtitle="Jelajahi seluruh produk yang tersedia di marketplace."
          />
          <ProductGrid />
        </section>
      </main>
    </div>
  );
}
