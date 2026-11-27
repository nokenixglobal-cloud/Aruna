//======================================================
// apps/web/app/(auth)/setup-awal/(company)/step4-pricing/types/addon-module.types.ts
//======================================================

import type {
  BillingPeriod,
} from "./pricing.types";


/* =====================================================
   BILLING CYCLE
===================================================== */

export type AddonBillingCycle =
  | "MONTHLY"
  | "YEARLY";


/* =====================================================
   ADD-ON MODULE
     
   SOURCE IDENTITAS:
     master.addon_modules

   SOURCE HARGA:
     master.pricing_addon_modules

   CATATAN:
     monthly_price dan yearly_price
     bukan kolom langsung dari
     master.addon_modules.

     Keduanya adalah hasil mapping
     pricing berdasarkan billing_cycle.
===================================================== */

export type AddonModule = {

  /* ================================================
     MASTER MODULE
  ================================================ */

  id:
    string;

  kode:
    string;

  nama:
    string;

  description?:
    | string
    | null;

  icon?:
    | string
    | null;

  is_active:
    boolean;


  /* ================================================
     PRICING MAPPING
  ================================================ */

  /*
   * Harga MONTHLY dari:
   *
   * master.pricing_addon_modules
   *
   * billing_cycle = MONTHLY
   */
  monthly_price:
    number;

  /*
   * Harga YEARLY dari:
   *
   * master.pricing_addon_modules
   *
   * billing_cycle = YEARLY
   */
  yearly_price:
    number;


  /* ================================================
     OPTIONAL METADATA
  ================================================ */

  sort_order?:
    | number
    | null;

  badge?:
    | string
    | null;

};


/* =====================================================
   ADD-ON PRICE
     
   SOURCE:
     master.pricing_addon_modules

   Relasi:
     pricing_addon_modules.addon_module_id
                    ↓
     master.addon_modules.id
===================================================== */

export type AddonModulePrice = {

  module_id:
    string;

  billing_cycle:
    AddonBillingCycle;

  price:
    number;

  final_price?:
    number |
    null;

  discount_rp?:
    number |
    null;

  discount_pct?:
    number |
    null;

  is_active?:
    boolean;

};


/* =====================================================
   SELECTED ADD-ON MODULE
     
   Digunakan untuk state onboarding.

   Tidak menyimpan data master lengkap.
   Hanya menyimpan data yang diperlukan
   untuk pilihan user dan perhitungan.
===================================================== */

export type SelectedAddonModule = {

  module_id:
    string;

  module_code:
    string;

  module_name:
    string;

  billing_period:
    BillingPeriod;

  price:
    number;

};


/* =====================================================
   ADD-ON API RESPONSE
     
   Endpoint:
     GET /master/pricing-addon

   Backend response:
     pricing_addon_modules
          +
     addon_modules

   Service kemudian melakukan mapping
   menjadi AddonModule[].
===================================================== */

export type AddonModuleResponse = {

  data:
    AddonModule[];

};


/* =====================================================
   ADD-ON SELECTION
     
   Digunakan oleh komponen UI.
===================================================== */

export type AddonModuleSelection = {

  module:
    AddonModule;

  billing_period:
    BillingPeriod;

  price:
    number;

  selected:
    boolean;

};
