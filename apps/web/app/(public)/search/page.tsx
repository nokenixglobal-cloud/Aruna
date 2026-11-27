"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import ProductGrid from "@/components/public/product/ProductGrid";
import GlassCard from "@/components/ui/cards/GlassCard";

function SearchResults() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";

  return (
    <main className="mx-auto min-h-[60vh] w-full max-w-[1600px] px-2 py-8 text-[var(--fg)] sm:px-4 lg:px-6">
      <GlassCard className="mb-6 !rounded-3xl !p-5 sm:!p-7">
        <div className="flex items-start gap-4">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
            <Search size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--text-soft)]">Marketplace Aruna</p>
            <h1 className="mt-1 break-words text-2xl font-extrabold tracking-tight sm:text-3xl">
              {query ? `Hasil untuk “${query}”` : "Cari produk dan toko"}
            </h1>
            <p className="mt-2 text-sm text-[var(--text-soft)]">
              {query
                ? "Hasil mencakup produk, produk rakitan, brand, dan nama toko."
                : "Masukkan nama produk, brand, atau toko pada kolom pencarian di atas."}
            </p>
          </div>
        </div>
      </GlassCard>

      {query ? (
        <section className="rounded-3xl border border-[var(--border-soft)] bg-[var(--card)] p-4 shadow-sm sm:p-6">
          <ProductGrid searchQuery={query} />
        </section>
      ) : (
        <GlassCard className="flex min-h-64 flex-col items-center justify-center !rounded-3xl !p-8 text-center">
          <Search size={34} className="text-[var(--brand-primary)]" />
          <h2 className="mt-4 text-lg font-bold">Mulai pencarian</h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-[var(--text-soft)]">Gunakan kolom pencarian di header, lalu tekan Enter untuk melihat produk yang cocok.</p>
        </GlassCard>
      )}
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<main className="mx-auto min-h-[60vh] w-full max-w-[1600px] px-2 py-8 text-sm text-[var(--text-soft)] sm:px-4 lg:px-6">Memuat pencarian...</main>}>
      <SearchResults />
    </Suspense>
  );
}
