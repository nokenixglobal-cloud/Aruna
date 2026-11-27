"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, Store } from "lucide-react";
import ProductCard from "@/components/public/product/ProductCard";
import { apiFetch } from "@/lib/fetcher";
import { getActiveProductPromotion } from "@/lib/product-promotion";

type Row = Record<string, any>;
type Props = { product: Row };

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/api$/, "");

function resolveStoreLogo(value?: string | null, ownerType?: string): string | undefined {
  if (!value?.trim()) return undefined;
  const raw = value.trim();
  if (/^(https?:|data:|blob:)/i.test(raw)) return raw;
  return `${API_BASE}${raw.startsWith("/") ? "" : ownerType === "unit" ? "/uploads/unit-logo/" : "/"}${raw}`;
}

function resolveImage(item: Row): string {
  const candidate = item.image_url ?? item.thumbnail ?? item.image ?? item.images?.[0]?.url ?? item.images?.[0];
  const raw = typeof candidate === "string" ? candidate : candidate?.url ?? candidate?.src ?? candidate?.path;
  if (typeof raw !== "string" || !raw.trim()) return "/placeholder.png";
  const value = raw.trim();
  return /^(https?:|data:|blob:)/i.test(value) ? value : `${API_BASE}${value.startsWith("/") ? "" : "/"}${value}`;
}

export default function SameStoreProducts({ product }: Props) {
  const ownerType = product?.unit_uuid ? "unit" : "tenant";
  const ownerId = product?.unit_uuid || product?.tenant_id;
  const [items, setItems] = useState<Row[]>([]);
  const [store, setStore] = useState<Row | null>(null);
  const [loading, setLoading] = useState(Boolean(ownerId));
  const [visibleCount, setVisibleCount] = useState(20);

  useEffect(() => {
    if (!ownerId) return;
    let active = true;
    Promise.all([
      apiFetch(`/products/public/store/${ownerType}/${encodeURIComponent(String(ownerId))}`, { cache: "no-store" }),
      apiFetch("/assembled-products/public/list", { cache: "no-store" }).catch(() => null),
    ]).then(async ([storeRes, assembledRes]) => {
      if (!storeRes.ok) throw new Error("Gagal memuat produk toko.");
      const storePayload = await storeRes.json();
      const assembledPayload = assembledRes?.ok ? await assembledRes.json() : {};
      const assembledRows: Row[] = Array.isArray(assembledPayload) ? assembledPayload : assembledPayload?.data ?? [];
      const assembledItems = assembledRows.filter((item) => String(ownerType === "unit" ? item.unit_uuid ?? "" : item.tenant_id ?? "") === String(ownerId));
      if (!active) return;
      setStore(storePayload?.store ?? null);
      setVisibleCount(20);
      setItems([
        ...(storePayload?.products ?? []).map((item: Row) => ({ ...item, product_source: "PRODUCT" })),
        ...assembledItems.map((item) => ({ ...item, product_source: "ASSEMBLED" })),
      ].filter((item) => String(item.id) !== String(product?.id)));
    }).catch(() => {
      if (active) setItems([]);
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [ownerId, ownerType, product?.id]);

  const storeHref = ownerId ? `/tenan-unit/${ownerType}/${encodeURIComponent(String(ownerId))}` : "/products";
  const storeName = store?.name || product?.store_name || product?.company_unit_name || product?.tenant_name || "Toko";
  const storeLogo = resolveStoreLogo(store?.logo_url, ownerType);

  const cards = useMemo(() => items.map((item) => {
    const assembled = item.product_source === "ASSEMBLED";
    const promotion = assembled ? null : getActiveProductPromotion(item);
    const variants: Row[] = Array.isArray(item.variants) ? item.variants : [];
    const variantPrices = variants.map((variant) => Number(variant.price)).filter((price) => Number.isFinite(price) && price > 0);
    const price = assembled
      ? Number(item.final_price ?? item.cost_estimate ?? item.costing?.estimated_price ?? item.price)
      : Number(promotion?.salePrice ?? item.price ?? item.min_price ?? variantPrices[0]);
    const units = Array.isArray(item.units) ? item.units : [];
    const unit = units.find((value: Row) => value.is_base)?.symbol ?? units[0]?.symbol ?? item.pricing_unit_symbol ?? item.unit_symbol ?? item.base_unit?.symbol ?? item.base_unit?.name ?? "";
    const rating = Number(item.rating ?? item.average_rating ?? item.rating_average ?? 4.8);
    const sold = Number(item.sold_count ?? item.sales_count ?? item.total_sold ?? 0);
    return {
      key: `${item.product_source}-${item.id}`,
      slug: String(item.slug ?? item.product_slug ?? item.id),
      name: item.name ?? item.product_name ?? "Produk",
      brandName: item.brand_name || item.brand?.name || item.brand_configuration?.name || "",
      storeName: item.company_unit_name || item.tenant_name || storeName,
      price: Number.isFinite(price) && price > 0 ? price : null,
      originalPrice: promotion?.regularPrice,
      unit,
      rating: Number.isFinite(rating) ? rating : 4.8,
      sold: Number.isFinite(sold) ? sold : 0,
      priceMode: !assembled && (item.price_mode === "VARIANT" || variants.length > 0) ? "VARIANT" as const : "SIMPLE" as const,
      variants,
      image: resolveImage(item),
    };
  }), [items, storeName]);
  const visibleCards = cards.slice(0, visibleCount);
  const hasMoreProducts = cards.length > visibleCount;

  if (!ownerId || (!loading && cards.length === 0)) return null;

  return <section className="space-y-3">
    <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-2.5">
        <Link href={storeHref} aria-label={`Lihat etalase ${storeName}`} className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--brand-primary-soft)] text-[var(--brand-primary)] transition hover:scale-[1.03]">
          {storeLogo ? <img src={storeLogo} alt="" className="h-full w-full object-cover" /> : <Store size={23} />}
        </Link>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--brand-primary)]">Dari toko yang sama</p>
          <Link href={storeHref} className="group mt-0.5 block truncate text-base font-extrabold tracking-tight text-[var(--fg)] transition hover:text-[var(--brand-primary)] sm:text-lg">
            Produk lain dari {storeName}
          </Link>
          {store?.tagline && <p className="mt-0.5 line-clamp-1 text-xs text-[var(--text-soft)]">{store.tagline}</p>}
        </div>
      </div>
    </div>

    {loading ? <div className="grid grid-cols-2 gap-x-2 gap-y-3 sm:grid-cols-3 sm:gap-x-3 sm:gap-y-4 md:grid-cols-4 lg:grid-cols-5">{Array.from({ length: 5 }, (_, index) => <div key={index} className="aspect-[4/5] animate-pulse rounded-2xl bg-[var(--surface-soft)]" />)}</div>
      : <>
        <div className="grid grid-cols-2 gap-x-2 gap-y-3 sm:grid-cols-3 sm:gap-x-3 sm:gap-y-4 md:grid-cols-4 lg:grid-cols-5">{visibleCards.map((item) => <ProductCard key={item.key} slug={item.slug} name={item.name} brandName={item.brandName} price={item.price} originalPrice={item.originalPrice} unit={item.unit} priceMode={item.priceMode} variants={item.variants} rating={item.rating} sold={item.sold} image={item.image} storeName={item.storeName} />)}</div>
        {hasMoreProducts && <div className="mt-5 flex justify-center"><button type="button" onClick={() => setVisibleCount((count) => count + 20)} className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-5 py-3 text-sm font-semibold text-[var(--fg)] shadow-sm transition hover:border-[var(--brand-primary)] hover:bg-[var(--brand-primary-soft)] hover:text-[var(--brand-primary)]">Muat 20 produk lainnya <ChevronDown size={17} /></button></div>}
      </>}
  </section>;
}
