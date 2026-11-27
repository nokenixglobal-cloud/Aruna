//======================================================
// apps\web\shared\unit-features\penjualan\constants\pos.ts
//======================================================

/* =====================================================
   LOCAL STORAGE
===================================================== */

export const POS_STORAGE_KEY = {
  VIEW_MODE: "pos_view",
} as const;

/* =====================================================
   VIEW MODE
===================================================== */

export const POS_VIEW = {
  GRID: "grid",
  LIST: "list",
} as const;

export type PosView =
  (typeof POS_VIEW)[keyof typeof POS_VIEW];

/* =====================================================
   SOURCE TYPE
===================================================== */

export const POS_SOURCE = {
  MANUAL: "manual",
  ORDER: "order",
} as const;

export type PosSource =
  (typeof POS_SOURCE)[keyof typeof POS_SOURCE];

/* =====================================================
   DEFAULT VALUE
===================================================== */

export const POS_DEFAULT = {
  TAX_RATE: 0,
  SERVICE_RATE: 0,
  DISCOUNT: 0,
} as const;

/* =====================================================
   SEARCH
===================================================== */

export const POS_SEARCH = {
  PRODUCT_PLACEHOLDER: "Cari produk...",
  CUSTOMER_PLACEHOLDER: "Cari Nama / HP / Email",
  ORDER_PLACEHOLDER: "Cari Pesanan...",
} as const;