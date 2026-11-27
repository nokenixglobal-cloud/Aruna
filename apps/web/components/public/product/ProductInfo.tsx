"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BadgeCheck, Box, Building2, MapPin, PackageCheck, Store, TrendingUp } from "lucide-react";
import { apiFetch } from "@/lib/fetcher";

type Props = {
  product?: any;
  tenant?: any;
  variant?: any;
  price?: number;
};

const API_ORIGIN = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/api\/?$/, "");

function resolveSellerLogo(value: unknown, ownerType: "unit" | "tenant") {
  const path = String(value ?? "").trim();
  if (!path) return "";
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  if (/^\/?uploads\//i.test(path)) return `${API_ORIGIN}/${path.replace(/^\//, "")}`;
  if (path.startsWith("/")) return `${API_ORIGIN}${path}`;
  return `${API_ORIGIN}/uploads/${ownerType === "unit" ? "unit-logo" : "tenants-logo"}/${path}`;
}

function resolveCompanyLogo(value: unknown) {
  const path = String(value ?? "").trim();
  if (!path) return "";
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  if (/^\/?uploads\//i.test(path)) return `${API_ORIGIN}/${path.replace(/^\//, "")}`;
  if (path.startsWith("/")) return `${API_ORIGIN}${path}`;
  return `${API_ORIGIN}/uploads/company-logo/${path}`;
}
export default function ProductInfo({ product, tenant, variant, price }: Props) {
  const [soldCount, setSoldCount] = useState<number | null>(null);
  const isAssembled = product?.product_source === "ASSEMBLED";
  const productSource = isAssembled ? "ASSEMBLED" : "PRODUCT";
  const brandName = product?.brand_name || product?.brand?.name || product?.brand_configuration?.name;
  const sellerOwnerType: "unit" | "tenant" = product?.unit_uuid ? "unit" : "tenant";
  const sellerName = product?.store_name || product?.company_unit_name || product?.tenant_name || tenant?.name;
  const sellerOwnerId = product?.unit_uuid || product?.tenant_id || tenant?.id;
  const sellerTagline = String(product?.seller_tagline || product?.tagline || product?.unit_tagline || product?.tenant_tagline || product?.company_unit?.tagline || product?.tenant?.tagline || tenant?.tagline || "").trim();
  const sellerHref = sellerOwnerId
    ? `/tenan-unit/${sellerOwnerType}/${encodeURIComponent(String(sellerOwnerId))}`
    : null;
  const sellerLogo = resolveSellerLogo(product?.seller_logo_url || tenant?.logo_url || tenant?.tenant_logo, sellerOwnerType);
  const parentCompanyName = product?.unit_uuid ? String(product?.parent_company_name ?? "").trim() : "";
  const parentCompanyLogo = parentCompanyName ? resolveCompanyLogo(product?.parent_company_logo) : "";
  const sellerAddress = String(product?.seller_address || tenant?.address || tenant?.alamat || "").trim();
  const location = [product?.seller_city_name, product?.seller_province_name]
    .map((value) => String(value ?? "").trim())
    .filter(Boolean)
    .join(", ");
  const stockValue = variant?.stock ?? product?.stock;
  const hasStock = stockValue !== null && stockValue !== undefined && Number.isFinite(Number(stockValue));
  const stock = hasStock ? Number(stockValue) : null;
  const variantUnits = Array.isArray(variant?.units) ? variant.units : [];
  const productUnits = Array.isArray(product?.units) ? product.units : [];
  const unit = variantUnits.find((item: any) => item.is_base)?.symbol
    || variantUnits[0]?.symbol
    || productUnits.find((item: any) => item.is_base)?.symbol
    || productUnits[0]?.symbol
    || product?.unit
    || product?.base_unit?.symbol;

  useEffect(() => {
    if (!product?.id) return;
    let active = true;
    const params = new URLSearchParams({ productSource });
    apiFetch(`/marketplace/product-recommendation/activity/${encodeURIComponent(String(product.id))}?${params}`, { cache: "no-store" })
      .then(async (response) => response.ok ? response.json() : null)
      .then((result) => {
        if (active && result) setSoldCount(Number(result.sold_count ?? 0));
      })
      .catch(() => {
        if (active) setSoldCount(null);
      });
    return () => { active = false; };
  }, [product?.id, productSource]);

  return (
    <div className="min-w-0">
      {sellerName && (
        <div className="border-b border-[var(--border-soft)] pb-3">
          <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">Dijual oleh</span>
          <div className="flex min-w-0 items-center gap-3">
            <span className="relative grid h-10 w-10 shrink-0 place-items-center text-[var(--brand-primary)]">
              {sellerLogo && <img src={sellerLogo} alt="" onError={(event) => { event.currentTarget.style.display = "none"; event.currentTarget.nextElementSibling?.classList.remove("hidden"); }} className="absolute inset-0 h-full w-full object-contain" />}
              <span className={sellerLogo ? "hidden" : "grid"}><Store size={20} /></span>
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                {sellerHref ? (
                  <Link href={sellerHref} className="inline-flex min-w-0 items-center gap-1 text-sm font-bold text-[var(--fg)] hover:text-[var(--brand-primary)]">
                    <span className="truncate">{sellerName}</span><BadgeCheck size={14} className="shrink-0 text-[var(--brand-primary)]" />
                  </Link>
                ) : <span className="truncate text-sm font-bold text-[var(--fg)]">{sellerName}</span>}
                {sellerTagline && <><span aria-hidden="true" className="hidden h-4 w-px bg-[var(--border-soft)] sm:block" /><span className="min-w-0 truncate text-xs text-[var(--text-soft)]">{sellerTagline}</span></>}
              </div>
              {parentCompanyName && (
                <p className="mt-1.5 flex min-w-0 items-center gap-1.5 text-[10px] leading-4 text-[var(--text-soft)]">
                  <span className="shrink-0 font-medium">Unit Usaha Milik:</span>
                  <span className="relative grid h-4 w-4 shrink-0 place-items-center text-[var(--brand-primary)]">
                    {parentCompanyLogo && <img src={parentCompanyLogo} alt="" onError={(event) => { event.currentTarget.style.display = "none"; event.currentTarget.nextElementSibling?.classList.remove("hidden"); }} className="absolute inset-0 h-full w-full object-contain" />}
                    <Building2 size={13} className={parentCompanyLogo ? "hidden" : ""} />
                  </span>
                  <strong className="truncate font-semibold text-[var(--fg)]">{parentCompanyName}</strong>
                </p>
              )}
              {(sellerAddress || location) && (
                <p className="mt-1 flex min-w-0 items-center gap-1 text-[10px] leading-4 text-[var(--text-soft)]">
                  <MapPin size={12} className="shrink-0 text-[var(--brand-primary)]" />
                  <span className="truncate">{[sellerAddress, location].filter(Boolean).join(" · ")}</span>
                </p>
              )}
            </div>
          </div>
        </div>
      )}
      <div className="mt-3">
        {isAssembled && <span className="mb-1 inline-flex items-center gap-1 rounded-full border border-amber-300/60 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-200"><Box size={12} />Produk rakitan</span>}
        <h1 className="break-words text-2xl font-extrabold leading-tight tracking-tight text-[var(--fg)] sm:text-3xl lg:text-[2rem]">{product?.name}</h1>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {Number.isFinite(Number(price)) && <div className="inline-flex items-baseline gap-1.5 px-1"><span className="text-xs font-semibold text-[var(--text-soft)]">Rp</span><strong className="text-xl font-extrabold leading-none tracking-tight text-[var(--brand-primary)]">{Number(price).toLocaleString("id-ID")}</strong></div>}

        {unit && <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--surface-soft)] px-2.5 py-1.5 text-[11px] text-[var(--text-soft)]"><Box size={13} />Satuan <strong className="text-[var(--fg)]">{unit}</strong></span>}
        {brandName && <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--brand-primary)]/20 bg-[var(--brand-primary-soft)] px-2.5 py-1.5 text-[11px]"><span className="font-medium text-[var(--text-soft)]">Brand</span><strong className="font-bold text-[var(--brand-primary)]">{brandName}</strong></span>}
        {soldCount !== null && <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--surface-soft)] px-2.5 py-1.5 text-[11px] text-[var(--text-soft)]"><TrendingUp size={13} className="text-[var(--brand-primary)]" />Terjual <strong className="text-[var(--fg)]">{soldCount.toLocaleString("id-ID")}</strong></span>}
        {hasStock && !isAssembled && <span className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] ${stock! > 0 ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" : "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"}`}><PackageCheck size={13} />Stok <strong>{stock!.toLocaleString("id-ID")}</strong></span>}
        {isAssembled && <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-800 dark:bg-amber-500/10 dark:text-amber-200"><PackageCheck size={13} />Dibuat sesuai pesanan</span>}

      </div>
    </div>
  );
}