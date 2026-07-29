//========================================================
// D:\aruna\apps\web\app\(public)\products\[slug]\page.tsx
//========================================================

"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import ProductGallery from "@/components/public/product/ProductGallery";
import ProductInfo from "@/components/public/product/ProductInfo";
import ProductOrderCard from "@/components/public/product/ProductOrderCard";
import ProductTabs from "@/components/public/product/ProductTabs";
import ProductReviewCard from "@/components/public/product/ProductReviewCard";

import StickyBuyBar from "@/components/public/product/StickyBuyBar";
import SmartUpsell from "@/components/public/product/SmartUpsell";
import LiveSalesWidget from "@/components/public/product/LiveSalesWidget";
import ShippingEstimator from "@/components/public/product/ShippingEstimator";
import TrustScoreCard from "@/components/public/product/TrustScoreCard";
import ReviewSummaryAI from "@/components/public/product/ReviewSummaryAI";
import FlashSaleTimer from "@/components/public/product/FlashSaleTimer";
import RecommendedProducts from "@/components/public/product/RecommendedProducts";

export default function ProductDetailPage() {
  const params = useParams();
  const slug = String(params?.slug || "");

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [selectedVariant, setSelectedVariant] =
    useState<any>(null);

  useEffect(() => {
    if (slug) loadProduct();
  }, [slug]);

  async function loadProduct() {
    try {
      setLoading(true);

      const urls = [
        `/api/products/public/${slug}`,
        `/api/assembled-products/public/${slug}`,
      ];

      for (const url of urls) {
        try {
          const res = await fetch(url, {
            cache: "no-store",
          });

          if (!res.ok) continue;

          const json = await res.json();

          const payload =
            json?.data?.product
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
                  tenant: {
                    name:
                      json.data.company_unit_name ||
                      "UMKM Indonesia",
                    slug: "#",
                  },
                }
              : null;

          if (payload) {
            setData(payload);
            setSelectedVariant(
              payload.product?.variants?.[0] || null
            );
            setLoading(false);
            return;
          }
        } catch {}
      }

      setData(null);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Memuat produk premium...
      </div>
    );
  }

  if (!data?.product) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Produk tidak ditemukan
      </div>
    );
  }

  const product = data.product;
  const tenant = data.tenant || {
    name: "UMKM Indonesia",
    slug: "#",
  };

  const price = Number(
    selectedVariant?.price ||
      product?.price ||
      product?.selling_price ||
      product?.min_price ||
      0
  );

  const FILE_BASE =
    process.env.NEXT_PUBLIC_FILE_URL ||
    "http://localhost:4000";

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-screen-2xl mx-auto px-4 md:px-8 py-8 md:py-10 space-y-8">

        {/* HERO */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          {/* LEFT */}
          <div className="xl:col-span-5">
            <ProductGallery
              product={product}
              fileBase={FILE_BASE}
            />
          </div>

          {/* CENTER */}
          <div className="xl:col-span-4 space-y-6">
            <FlashSaleTimer />

            <ProductInfo
              product={product}
              tenant={tenant}
              price={price}
            />

            <LiveSalesWidget />
          </div>

          {/* RIGHT */}
          <div className="xl:col-span-3">
            <ProductOrderCard
              product={product}
              selectedVariant={selectedVariant}
              onVariantChange={
                setSelectedVariant
              }
            />
          </div>
        </section>

        {/* SUPPORT SECTION */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ShippingEstimator />
          <TrustScoreCard />
        </section>

        {/* UPSELL */}
        <section>
          <SmartUpsell />
        </section>

        {/* DETAIL */}
        <section>
          <ProductTabs product={product} />
        </section>

        {/* REVIEW */}
        <section className="space-y-5">
          <ReviewSummaryAI />

          <div className="grid md:grid-cols-2 gap-4">
            <ProductReviewCard />
            <ProductReviewCard />
          </div>
        </section>

        {/* RECOMMEND */}
        <section>
          <RecommendedProducts />
        </section>
      </main>

      <StickyBuyBar price={price} />
    </div>
  );
}