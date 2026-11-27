//======================================================
//apps\web\app\(public)\tenan-unit\_types\store.types.ts
//======================================================
export type StoreOwnerType = "tenant" | "unit";

export type PublicStore = {
  id: string;
  owner_type: StoreOwnerType;
  name: string;
  tagline?: string | null;
  description?: string | null;
  logo_url?: string | null;
  banner?: string | null;
  address?: string | null;
  provinsi_name?: string | null;
  kabupaten_name?: string | null;
  parent_company_name?: string | null;
  parent_company_logo?: string | null;
  company?: { name?: string | null; logo_url?: string | null } | null;
};

export type PublicStoreProduct = {
  id: string;
  slug: string;
  name: string;
  price: number;
  discount_price?: number | string | null;
  discount_type?: string | null;
  discount_start_at?: string | null;
  discount_end_at?: string | null;
  variants?: unknown[];
  unit?: string;
  image?: string;
  storeName?: string;
  source: "normal" | "assembled";
  created_at?: string;
};
