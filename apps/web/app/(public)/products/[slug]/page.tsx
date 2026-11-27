
 //==============================================
 //apps\web\app\(public)\products\[slug]\page.tsx
 //==============================================

"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import ProductGallery from "@/components/public/product/ProductGallery";
import ProductInfo from "@/components/public/product/ProductInfo";
import ProductOrderCard from "@/components/public/product/ProductOrderCard";
import ProductTabs from "@/components/public/product/ProductTabs";
import ProductReviewCard from "@/components/public/product/ProductReviewCard";

import StickyBuyBar from "@/components/public/product/StickyBuyBar";
import LiveSalesWidget from "@/components/public/product/LiveSalesWidget";
import ShippingEstimator from "@/components/public/product/ShippingEstimator";
import FlashSaleTimer from "@/components/public/product/FlashSaleTimer";
import RecommendedProducts from "@/components/public/product/RecommendedProducts";
import SameStoreProducts from "@/components/public/product/SameStoreProducts";

import { getActiveProductPromotion } from "@/lib/product-promotion";
import { apiFetch } from "@/lib/fetcher";

export default function ProductDetailPage() {
  const params = useParams();
  const slug = String(params?.slug || "");

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (slug) loadProduct();
  }, [slug]);

  async function loadProduct() {
    try {
      setLoading(true);
      setQuantity(1);

      const urls = [
        `/api/products/public/${slug}`,
        `/api/assembled-products/public/${slug}`,
      ];

      for (const url of urls) {
        try {
          const res = await fetch(url, { cache: "no-store" });

          if (!res.ok) continue;

          const json = await res.json();

          const payload = json?.data?.product
            ? {
                product: json.data.product,
                tenant: json.data.tenant,
              }
            : json?.product
              ? {
                  product: json.product,
                  tenant: json.tenant,
                }
              : json?.data
                ? {
                    product: json.data,
                    tenant:
                      json.data.store_name ||
                      json.data.company_unit_name ||
                      json.data.tenant_name
                        ? {
                            name:
                              json.data.store_name ||
                              json.data.company_unit_name ||
                              json.data.tenant_name,
                            slug:
                              json.data.store_slug ||
                              json.data.unit_slug ||
                              null,
                          }
                        : null,
                  }
                : null;

          if (payload) {
            const productSource = url.includes("/assembled-products/")
              ? "ASSEMBLED"
              : "PRODUCT";

            const finalPayload = {
              ...payload,
              product: {
                ...payload.product,
                product_source: productSource,
              },
            };

            setData(finalPayload);
            setSelectedVariant(
              finalPayload.product?.variants?.[0] || null,
            );

            // Catat product view.
            try {
              await apiFetch(
                "/marketplace/product-recommendation/views",
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    product_id: finalPayload.product.id,
                    product_source: productSource,
                    session_id: getMarketplaceSessionId(),
                  }),
                },
              );
            } catch (error) {
              console.error("RECORD PRODUCT VIEW ERROR:", error);
            }

            setLoading(false);
            return;
          }
        } catch {
          // Lanjutkan ke endpoint berikutnya.
        }
      }

      setData(null);
    } finally {
      setLoading(false);
    }
  }

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4 text-[var(--text-soft)]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-[var(--border-soft)] border-t-[var(--primary)]" />

          <p className="text-sm font-medium">
            Memuat produk premium...
          </p>
        </div>
      </div>
    );
  }

  // =====================================================
  // NOT FOUND
  // =====================================================

  if (!data?.product) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4">
        <div className="w-full max-w-md rounded-3xl border border-[var(--border-soft)] bg-[var(--card)] p-8 text-center shadow-xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--primary)]">
            !
          </div>

          <h1 className="mt-5 text-lg font-bold text-[var(--fg)]">
            Produk tidak ditemukan
          </h1>

          <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">
            Produk yang Anda cari mungkin sudah tidak tersedia
            atau telah dipindahkan.
          </p>
        </div>
      </div>
    );
  }

  const product = data.product;
  const tenant = data.tenant ?? null;

  const promotion = selectedVariant
    ? getActiveProductPromotion(selectedVariant)
    : getActiveProductPromotion(product);

  const price = Number(
    promotion?.salePrice ||
      selectedVariant?.price ||
      product?.price ||
      product?.selling_price ||
      product?.min_price ||
      0,
  );

  const isAssembledProduct =
    product?.product_source === "ASSEMBLED";

  const FILE_BASE =
    process.env.NEXT_PUBLIC_FILE_URL || "http://localhost:4000";

  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--background)] text-[var(--fg)] transition-colors duration-300">
      {/* AMBIENT BACKGROUND */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 -z-0 h-[420px] opacity-40"
        style={{
          background: `
            radial-gradient(
              circle at 15% 10%,
              var(--brand-primary-soft),
              transparent 42%
            ),
            radial-gradient(
              circle at 85% 5%,
              var(--brand-primary-soft),
              transparent 38%
            )
          `,
        }}
      />

      <main className="relative z-10 mx-auto w-full max-w-[1600px] space-y-8 px-2 py-6 sm:px-4 md:py-10 lg:px-6 lg:space-y-10">
        {/* =================================================
            HERO
        ================================================= */}

        <section className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12 xl:gap-8">
          {/* Kolom kiri dan kanan dibuat sebagai alur vertikal terpisah.
              Saat ongkir dibuka, yang terdorong hanya konten di kolom kanan. */}
          <div className="contents xl:col-span-5 xl:flex xl:min-w-0 xl:flex-col xl:gap-5">
            <div className="order-1 xl:order-none">
              <ProductGallery product={product} fileBase={FILE_BASE} />
            </div>

            <div className="order-6 xl:order-none">
              <LiveSalesWidget
                productId={String(product.id)}
                productSource={
                  isAssembledProduct ? "ASSEMBLED" : "PRODUCT"
                }
              />
            </div>

            <div className="order-7 xl:order-none">
              <ProductTabs product={product} />
            </div>
          </div>

          <div className="contents xl:col-span-7 xl:flex xl:min-w-0 xl:flex-col xl:gap-5">
            <div className="order-2 xl:order-none">
              <div
                id="product-order-panel"
                className={`overflow-hidden rounded-[28px] border bg-[var(--card)] shadow-lg shadow-black/[0.04] ${isAssembledProduct ? "border-amber-300/60 dark:border-amber-400/20" : "border-[var(--border-soft)]"}`}
              >
                <div className="space-y-6 p-5 sm:p-6 lg:p-7">
                  <ProductInfo
                    product={product}
                    tenant={tenant}
                    variant={selectedVariant}
                    price={price}
                  />

                  <FlashSaleTimer
                    product={
                      !isAssembledProduct
                        ? selectedVariant
                          ? { ...selectedVariant, price: selectedVariant.price }
                          : product
                        : null
                    }
                  />

                  <div className="border-t border-[var(--border-soft)] pt-5">
                    <ProductOrderCard
                      product={product}
                      selectedVariant={selectedVariant}
                      price={price}
                      quantity={quantity}
                      onQuantityChange={setQuantity}
                      onVariantChange={(variant) => {
                        setSelectedVariant(variant);
                        setQuantity(1);
                      }}
                      layout="embedded"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="order-3 xl:order-none">
              <ShippingEstimator
                productId={String(product.id)}
                variantId={selectedVariant?.id ?? null}
                quantity={quantity}
                weightKg={selectedVariant?.weight ?? product?.weight}
                isAssembled={isAssembledProduct}
              />
            </div>
          </div>
        </section>

        {/* =================================================
            REVIEW
        ================================================= */}

        <ProductReviewCard />

        {/* =================================================
            RECOMMENDED PRODUCTS
        ================================================= */}

        <section className="space-y-5">
          <SameStoreProducts product={product} />

          <RecommendedProducts
            code="SIMILAR_PRODUCTS"
            productId={product.id}
            productSource={
              product?.product_source === "ASSEMBLED"
                ? "ASSEMBLED"
                : "PRODUCT"
            }
          />
        </section>

        {/* BOTTOM BRAND ACCENT */}

        <div
          className="mx-auto h-px w-full max-w-5xl opacity-60"
          style={{
            background: `
              linear-gradient(
                90deg,
                transparent,
                var(--primary),
                transparent
              )
            `,
          }}
        />
      </main>

      {/* STICKY BUY BAR */}

      <StickyBuyBar price={price} />
    </div>
  );
}

function getMarketplaceSessionId(): string {
  const key = "marketplace_view_session_id";

  try {
    const existing = window.sessionStorage.getItem(key);

    if (existing) return existing;

    const created =
      typeof window.crypto?.randomUUID === "function"
        ? window.crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    window.sessionStorage.setItem(key, created);

    return created;
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}
