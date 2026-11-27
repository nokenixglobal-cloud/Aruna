// ======================================================
// apps/web/shared/unit-features/brands/types/Brands.types.ts
// ======================================================

export type Brand = {
  id: string;
  name: string;
  kode?: string | null;
  description?: string | null;
  is_active?: boolean;
  master_brand_id?: string | null;
};

export type BrandsMode =
  | "SYSTEM"
  | "TENANT"
  | "UNIT";

export type BrandsProps = {
  mode?: BrandsMode;
  tenantId?: string;
  unitUuid?: string;
  title?: string;
  subtitle?: string;
  showBackButton?: boolean;
  onBack?: () => void;
};

export type BrandActionType =
  | "delete"
  | "toggle";

export type BrandFormData = {
  nama: string;
  kode: string;
  description: string;
};