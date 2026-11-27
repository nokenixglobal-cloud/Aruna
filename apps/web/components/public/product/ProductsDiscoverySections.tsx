"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useOptionalProductFilter } from "@/contexts/ProductFilterContext";
import ProductCard from "@/components/public/product/ProductCard";
import ProductSectionHeading from "@/components/public/product/ProductSectionHeading";

type DiscoveryProduct = {
  id: string;
  slug?: string;
  name?: string;
  image_url?: string;
  image?: string;
  price?: number | string | null;
  final_price?: number | string | null;
  product_source?: "PRODUCT" | "ASSEMBLED";
  store_name?: string | null;
  brand_name?: string | null;
  unit?: string | null;
};

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/$/, "");
const FILE_URL = (process.env.NEXT_PUBLIC_FILE_URL || API_URL.replace(/\/api$/, "")).replace(/\/$/, "");

function normalizeImage(path?: string | null) {
  if (!path) return "/placeholder.png";
  if (/^https?:\/\//i.test(path)) return path;
  return `${FILE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

function unwrapProducts(value: any): DiscoveryProduct[] {
  const rows = Array.isArray(value) ? value : value?.data;
  return Array.isArray(rows) ? rows : [];
}

function getSessionSeed() {
  const key = "aruna:products:popular-order:v1";
  let seed = sessionStorage.getItem(key);
  if (!seed) {
    seed = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    sessionStorage.setItem(key, seed);
  }
  return seed;
}

function sessionShuffle(items: DiscoveryProduct[]) {
  const seed = getSessionSeed();
  const hash = (value: string) => {
    let result = 2166136261;
    for (const char of value) {
      result ^= char.charCodeAt(0);
      result = Math.imul(result, 16777619);
    }
    return result >>> 0;
  };
  return [...items].sort((a, b) => hash(`${seed}:${a.id}`) - hash(`${seed}:${b.id}`));
}

function ProductShelf({
  title,
  subtitle,
  products,
  kind,
}: {
  title: string;
  subtitle: string;
  products: DiscoveryProduct[];
  kind: "popular" | "best" | "newest";
}) {
  if (!products.length) return null;
  return (
    <section className="space-y-3">
      <ProductSectionHeading kind={kind} title={title} subtitle={subtitle} />

      <div className="grid grid-cols-2 gap-x-2 gap-y-3 sm:grid-cols-3 sm:gap-x-3 sm:gap-y-4 lg:grid-cols-5">
        {products.slice(0, 20).map((product) => {
          const price = Number(product.price ?? product.final_price);

          return (
            <ProductCard
              key={`${product.product_source || "PRODUCT"}-${product.id}`}
              slug={String(product.slug || product.id)}
              name={product.name || "Produk"}
              price={Number.isFinite(price) && price > 0 ? price : null}
              priceMode="SIMPLE"
              image={normalizeImage(product.image_url || product.image)}
              brandName={product.brand_name || undefined}
              unit={product.unit || undefined}
              storeName={product.store_name || undefined}
              badge={kind === "best" ? "Best Seller" : kind === "newest" ? "New" : undefined}
            />
          );
        })}
      </div>
    </section>
  );
}

export default function ProductsDiscoverySections() {
  const searchParams = useSearchParams();
  const productFilter = useOptionalProductFilter();
  const hasProductFilter = Boolean(
    searchParams.get("brand") ||
    searchParams.get("category") ||
    searchParams.get("product_type") ||
    searchParams.get("kabupaten") ||
    searchParams.get("provinsi") ||
    searchParams.get("promo") === "1" ||
    productFilter?.selectedCategory ||
    productFilter?.selectedType,
  );
  const [popular, setPopular] = useState<DiscoveryProduct[]>([]);
  const [bestSelling, setBestSelling] = useState<DiscoveryProduct[]>([]);
  const [newest, setNewest] = useState<DiscoveryProduct[]>([]);

  useEffect(() => {
    let cancelled = false;
    const load = async (type: string, limit = 20) => {
      try {
        const response = await fetch(
          `${API_URL}/marketplace/product-recommendation/discovery/${type}?limit=${limit}`,
          { cache: "no-store" },
        );
        if (!response.ok) return [];
        return unwrapProducts(await response.json());
      } catch {
        return [];
      }
    };

    void Promise.all([load("POPULAR", 40), load("BEST_SELLING"), load("NEWEST")]).then(
      ([popularRows, bestRows, newestRows]) => {
        if (cancelled) return;
        setPopular(sessionShuffle(popularRows));
        setBestSelling(bestRows);
        setNewest(newestRows);
      },
    );

    return () => {
      cancelled = true;
    };
  }, []);

  if (hasProductFilter) return null;

  return (
    <div className="space-y-5">
      <ProductShelf
        kind="popular"
        title="Produk Terpopuler"
        subtitle="Produk yang paling banyak dilihat, dengan urutan bergilir setiap sesi."
        products={popular}
      />
      {bestSelling.length > 0 ? (
        <ProductShelf
          kind="best"
          title="Produk Terlaris"
          subtitle="Produk yang sudah mencatat transaksi berhasil."
          products={bestSelling}
        />
      ) : (
        <ProductShelf
          kind="newest"
          title="Produk terbaru"
          subtitle="Temukan produk baru dari para penjual di Aruna."
          products={newest}
        />
      )}
    </div>
  );
}
