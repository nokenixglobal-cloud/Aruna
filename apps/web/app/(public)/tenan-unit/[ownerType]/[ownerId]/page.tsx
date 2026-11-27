//================================================================
//apps\web\app\(public)\tenan-unit\[ownerType]\[ownerId]\page.tsx
//================================================================

import { notFound } from "next/navigation";
import CompanyUnitStoreProfile from "../../_components/CompanyUnitStoreProfile";
import StoreHeader from "../../_components/StoreHeader";
import StoreProductSection from "../../_components/StoreProductSection";
import TenantStoreProfile from "../../_components/TenantStoreProfile";
import type { PublicStore, PublicStoreProduct, StoreOwnerType } from "../../_types/store.types";

type Row = Record<string, any>;
type Props = { params: Promise<{ ownerType: string; ownerId: string }> };

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
const API_BASE = API.replace(/\/api$/, "");

function resolveMedia(value?: string | null, ownerType?: StoreOwnerType, mediaType?: "logo" | "banner") {
  if (!value?.trim()) return null;
  const path = value.trim();
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  const folder = ownerType === "unit" && mediaType ? `/uploads/unit-${mediaType}/` : "/";
  return `${API_BASE}${path.startsWith("/") ? "" : folder}${path}`;
}

function resolveCompanyLogo(value?: string | null) {
  const path = value?.trim();
  if (!path) return null;
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  if (/^\/?uploads\/company-logo\//i.test(path)) return `${API_BASE}/${path.replace(/^\//, "")}`;
  if (path.startsWith("/")) return `${API_BASE}${path}`;
  return `${API_BASE}/uploads/company-logo/${path}`;
}

function resolveImage(value?: string | null) {
  return resolveMedia(value) || "/placeholder.png";
}

function getUnit(item: Row) {
  const configured = [
    ...(Array.isArray(item.units) ? item.units : []),
    ...(Array.isArray(item.variants) ? item.variants.flatMap((variant: Row) => variant.units ?? []) : []),
  ];
  const base = configured.find((unit: Row) => unit?.is_base) ?? configured[0];
  return base?.symbol || base?.name || item.pricing_unit_symbol || item.unit_symbol || item.unit || "";
}

export default async function PublicStorePage({ params }: Props) {
  const { ownerType, ownerId } = await params;
  if (!(ownerType === "tenant" || ownerType === "unit") || !/^[0-9a-f-]{36}$/i.test(ownerId)) notFound();
  const typedOwnerType: StoreOwnerType = ownerType;

  let payload: any;
  let assembledPayload: any;
  try {
    const [storeResponse, assembledResponse] = await Promise.all([
      fetch(`${API}/products/public/store/${typedOwnerType}/${encodeURIComponent(ownerId)}`, { cache: "no-store" }),
      fetch(`${API}/assembled-products/public/list`, { cache: "no-store" }).catch(() => null),
    ]);
    if (!storeResponse.ok) notFound();
    payload = await storeResponse.json();
    assembledPayload = assembledResponse?.ok ? await assembledResponse.json() : null;
  } catch {
    notFound();
  }

  const store = payload?.store as PublicStore | undefined;
  if (!store) notFound();
  const products: Row[] = Array.isArray(payload?.products) ? payload.products : [];
  const assembledRows: Row[] = Array.isArray(assembledPayload) ? assembledPayload : assembledPayload?.data ?? [];
  const assembled = assembledRows.filter((item) => String(typedOwnerType === "unit" ? item.unit_uuid ?? "" : item.tenant_id ?? "") === ownerId);
  const productCards: PublicStoreProduct[] = [
    ...products.map((item) => ({
      id: String(item.id),
      slug: String(item.slug || item.id),
      name: item.name || "Produk",
      price: Number(item.price ?? item.min_price ?? item.final_price ?? 0),
      discount_price: item.discount_price ?? null,
      discount_type: item.discount_type ?? null,
      discount_start_at: item.discount_start_at ?? null,
      discount_end_at: item.discount_end_at ?? null,
      variants: item.variants ?? [],
      unit: getUnit(item),
      image: resolveImage(item.image_url ?? item.thumbnail ?? item.image),
      storeName: store.name,
      source: "normal" as const,
      created_at: item.created_at,
    })),
    ...assembled.map((item) => ({
      id: String(item.id),
      slug: String(item.slug || item.id),
      name: item.name || "Produk rakitan",
      price: Number(item.final_price ?? item.cost_estimate ?? item.costing?.estimated_price ?? item.price ?? 0),
      unit: getUnit(item),
      image: resolveImage(item.image_url),
      storeName: store.name,
      source: "assembled" as const,
      created_at: item.created_at,
    })),
  ];
  const logo = resolveMedia(store.logo_url, typedOwnerType, "logo");
  const location = [store.kabupaten_name, store.provinsi_name].filter(Boolean).join(", ");
  const address = typeof store.address === "string" ? store.address.trim() : "";

  return (
    <main className="mx-auto w-full max-w-[1600px] space-y-6 px-2 pb-24 pt-6 text-[var(--fg)] sm:px-4 lg:px-6">
      <StoreHeader
        ownerType={typedOwnerType}
        name={store.name}
        tagline={store.tagline}
        description={store.description}
        logo={logo}
      />

      {typedOwnerType === "unit" ? (
        <CompanyUnitStoreProfile
          name={store.name}
          location={location}
          address={address}
          productCount={productCards.length}
          companyName={store.parent_company_name || store.company?.name || ""}
          companyLogo={resolveCompanyLogo(store.parent_company_logo || store.company?.logo_url)}
        />
      ) : (
        <TenantStoreProfile name={store.name} location={location} address={address} productCount={productCards.length} />
      )}

      <StoreProductSection products={productCards} />
    </main>
  );
}
