//==================================================
// apps\web\shared\unit-features\products\ProductsMaster\types\product.types.ts
//==================================================

export type ProductStock = {
  warehouse_name: string;
  qty: number;
};

/* ============================================================
   MODE
============================================================ */

export type ProductsMode =
  | "TENANT"
  | "UNIT";

/* ============================================================
   MASTER PROPS
============================================================ */

export type ProductsMasterProps = {
  mode: ProductsMode;
  tenantId?: string;
  unitUuid?: string;
  basePath: string;
  apiEndpoint: string;
  onSuccess?: () => void;
};

/* ============================================================
   PRODUCT UNIT
============================================================ */

export type ProductUnit = {
  id?: string;
  unit_id?: string;
  name?: string;
  symbol?: string | null;
  price?: number | null;
  is_base?: boolean;
};

/* ============================================================
   PRODUCT VARIANT
============================================================ */

export type ProductVariant = {
  id?: string;
  name?: string;
  price?: number | null;
  discount_price?: number | null;
  discount_start_at?: string | null;
  discount_end_at?: string | null;
  stock?: number | null;
  is_active?: boolean;

  stocks?: ProductStock[];

  units?: ProductUnit[];

  attributes?: {
    warna?: string;
    ukuran?: string;
    dimensi?: string;
  };
};

/* ============================================================
   PRODUCT ITEM
============================================================ */

export type ProductItem = {
  id: string;
  name: string;

  price?: number | null;
  stock?: number | null;

  unit?: string;
  min_stock?: number;

  price_mode:
    | "SINGLE"
    | "VARIANT";

  is_active?: boolean;
  is_published?: boolean;

  image_url?: string;
  gallery?: string[];

  units?: ProductUnit[];
  stocks?: ProductStock[];
  variants?: ProductVariant[];
};

/* ============================================================
   CONFIRM ACTION
============================================================ */

export type ConfirmAction =
  | "delete"
  | "toggle"
  | "publish"
  | "unpublish"
  | null;
