//======================================================
// apps/web/app/(auth)/setup-awal/(company)/step4-pricing/types/pricing.types.ts
//======================================================

/* =====================================================
   BILLING
===================================================== */

export type BillingPeriod =
  | "monthly"
  | "yearly";


/* =====================================================
   PRICING MASTER
===================================================== */

export type Pricing = {
  id?: string;

  bidang_usaha_id?: string;

  billing_cycle?:
    | string
    | null;

  price?:
    | number
    | null;

  final_price?:
    | number
    | null;

  discount_rp?:
    | number
    | null;

  discount_pct?:
    | number
    | null;

  is_active?:
    | boolean
    | null;
};


/* =====================================================
   BIDANG USAHA
===================================================== */

export type BidangUsaha = {
  id: string;

  kode?:
    | string
    | null;

  nama: string;

  description?:
    | string
    | null;

  icon?:
    | string
    | null;

  pricing?:
    Pricing[];

  /*
   * Tetap dipertahankan karena
   * endpoint business-fields saat ini
   * masih mengirim menu/features.
   *
   * Approval TIDAK dimasukkan
   * melalui property ini.
   */
  menus?:
    MenuFeature[];
};


/* =====================================================
   MENU FEATURE
===================================================== */

export type MenuFeature = {
  id: string;

  label: string;

  key?:
    | string
    | null;

  icon?:
    | string
    | null;

  route?:
    | string
    | null;

  module?:
    | string
    | null;

  order_number?:
    | number
    | null;

  is_active?:
    | boolean
    | null;

  is_visible?:
    | boolean
    | null;

  level?:
    | number
    | null;

  group_name?:
    | string
    | null;
};


/* =====================================================
   UNIT
===================================================== */

export type UnitForm = {
  nama_unit: string;

  alamat_unit: string;
};


/* =====================================================
   PRICING ROW
===================================================== */

export type PricingRow = {
  id: string;

  nama: string;

  unitCount: number;

  price_per_unit: number;

  discount_rp: number;

  discount_pct: number;

  subtotal: number;
};


/* =====================================================
   PRICING SUMMARY
===================================================== */

export type PricingSummary = {
  bidangSubtotal: number;

  addonSubtotal: number;

  discountTotal: number;

  grandTotal: number;
};


/* =====================================================
   STEP 4 PAYLOAD
===================================================== */

export type PricingAddonSelection = {
  module_id: string;

  module_code: string;

  module_name: string;

  billing_period: BillingPeriod;

  price: number;
};


export type Step4PricingData = {
  detail: PricingRow[];

  addons: PricingAddonSelection[];

  billing_period: BillingPeriod;

  total: number;
};
