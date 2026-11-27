//===========================================================
// apps/web/components/public/product/RecommendedProducts.tsx
//===========================================================

"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import ProductCard from "@/components/public/product/ProductCard";

type ProductSource =
  | "PRODUCT"
  | "ASSEMBLED";

type Item = {
  id?: string | number;
  slug?: string;
  name?: string;
  image_url?: string;
  image?: string;
  price?: number | string | null;
  final_price?: number | string | null;
  min_price?: number | string | null;
  original_price?: number | string | null;
  brand_name?: string | null;
  brandName?: string | null;
  store_name?: string | null;
  company_unit_name?: string | null;
  tenant_name?: string | null;
  unit?: string | null;
  unit_symbol?: string | null;
  rating?: number | string | null;
  average_rating?: number | string | null;
  sold_count?: number | string | null;
  sales_count?: number | string | null;
  [key: string]: any;
  product_source?: ProductSource;
};

type Props = {
  code?: string;
  productId?: string;
  productSource?: ProductSource;
  items?: Item[];
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";
const FILE_URL = (process.env.NEXT_PUBLIC_FILE_URL || API_URL.replace(/\/api\/?$/, "")).replace(/\/$/, "");

function resolveImage(value?: string | null) {
  const image = value?.trim();
  if (!image) return "/placeholder.png";
  if (/^(https?:|data:|blob:)/i.test(image)) return image;
  return `${FILE_URL}${image.startsWith("/") ? "" : "/"}${image}`;
}

export default function RecommendedProducts({
  code = "SIMILAR_PRODUCTS",
  productId,
  productSource = "PRODUCT",
  items: initialItems,
}: Props) {
  const [items, setItems] = useState<Item[]>(
    initialItems ?? [],
  );

  const [loading, setLoading] =
    useState(!initialItems);

  useEffect(() => {
    if (initialItems) {
      setItems(initialItems);
      setLoading(false);
      return;
    }

    let cancelled = false;

    const loadRecommendations =
      async () => {
        try {
          setLoading(true);

          const params =
            new URLSearchParams();

          if (productId) {
            params.set(
              "productId",
              productId,
            );

            params.set(
              "productSource",
              productSource,
            );
          }

          const query =
            params.toString();

          const response =
            await fetch(
              `${API_URL}/marketplace/product-recommendation/${encodeURIComponent(
                code,
              )}/products${
                query
                  ? `?${query}`
                  : ""
              }`,
              {
                method: "GET",
                cache: "no-store",
              },
            );

          if (!response.ok) {
            throw new Error(
              "Gagal mengambil produk rekomendasi",
            );
          }

          const result =
            await response.json();

          if (!cancelled) {
            setItems(
              Array.isArray(result)
                ? result
                : result?.data ?? [],
            );
          }
        } catch (error) {
          console.error(
            "LOAD RECOMMENDED PRODUCTS ERROR:",
            error,
          );

          if (!cancelled) {
            setItems([]);
          }
        } finally {
          if (!cancelled) {
            setLoading(false);
          }
        }
      };

    void loadRecommendations();

    return () => {
      cancelled = true;
    };
  }, [
    code,
    productId,
    productSource,
    initialItems,
  ]);

  // =====================================================
  // EMPTY / LOADING
  // =====================================================

  if (
    !loading &&
    items.length === 0
  ) {
    return null;
  }

  return (
    <section className="space-y-3 text-[var(--fg)]">
      {/* =================================================
          HEADER
      ================================================= */}

      <div className="flex items-center gap-2.5">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
          <Sparkles size={18} strokeWidth={2.2} />
        </div>
        <div>
          <h3 className="text-base font-extrabold tracking-tight text-[var(--fg)] sm:text-lg">Produk Rekomendasi</h3>
          <p className="text-xs text-[var(--text-soft)] sm:text-sm">Pilihan lain yang mungkin Anda suka</p>
        </div>
      </div>

      {/* =================================================
          LOADING
      ================================================= */}

      {loading ? (
        <div
          className="
            grid
            grid-cols-2
            gap-x-2
            gap-y-3
            sm:grid-cols-3
            sm:gap-x-3
            sm:gap-y-4
            md:grid-cols-4
            lg:grid-cols-5
          "
        >
          {Array.from({
            length: 5,
          }).map((_, index) => (
            <div
              key={index}
              className="
                overflow-hidden
                rounded-3xl
                border
                border-[var(--border-soft)]
                bg-[var(--card)]
              "
            >
              <div
                className="
                  aspect-square
                  animate-pulse
                  bg-[var(--surface-soft)]
                "
              />

              <div className="space-y-2 p-4">
                <div
                  className="
                    h-4
                    w-3/4
                    animate-pulse
                    rounded
                    bg-[var(--surface-soft)]
                  "
                />

                <div
                  className="
                    h-4
                    w-1/2
                    animate-pulse
                    rounded
                    bg-[var(--surface-soft)]
                  "
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* =================================================
           PRODUCT GRID
        ================================================= */

        <div
          className="
            grid
            grid-cols-2
            gap-x-2
            gap-y-3
            sm:grid-cols-3
            sm:gap-x-3
            sm:gap-y-4
            md:grid-cols-4
            lg:grid-cols-5
          "
        >
          {items.map((item) => {
            const slug = String(item.slug ?? item.id ?? "");
            if (!slug) return null;

            const priceValue = Number(item.final_price ?? item.price ?? item.min_price);
            const originalPrice = Number(item.original_price ?? item.regular_price);
            const rating = Number(item.rating ?? item.average_rating ?? 4.8);
            const sold = Number(item.sold_count ?? item.sales_count ?? 0);
            const storeName = item.store_name
              || item.company_unit_name
              || item.company_unit?.name
              || item.company_unit?.unit_name
              || item.tenant_name
              || item.tenant?.name
              || item.store?.name;

            return <ProductCard
              key={`${item.product_source ?? "PRODUCT"}-${item.id ?? slug}`}
              slug={slug}
              name={item.name || "Produk"}
              image={resolveImage(item.image_url || item.image)}
              price={Number.isFinite(priceValue) && priceValue > 0 ? priceValue : null}
              originalPrice={Number.isFinite(originalPrice) && originalPrice > 0 ? originalPrice : undefined}
              priceMode="SIMPLE"
              unit={item.unit ?? item.unit_symbol ?? item.unit_name ?? item.product_unit?.symbol ?? undefined}
              brandName={item.brand_name || item.brandName || item.brand?.name || item.brand_configuration?.name || undefined}
              storeName={storeName || undefined}
              rating={Number.isFinite(rating) ? rating : 4.8}
              sold={Number.isFinite(sold) ? sold : 0}
            />;
          })}
        </div>
      )}
    </section>
  );
}

