//======================================================
// apps/web/app/admin/master/pricing-addon-module/types/pricing-addon.types.ts
//======================================================

/* =====================================================
   BILLING CYCLE
===================================================== */

export type BillingCycle =
  | "MONTHLY"
  | "YEARLY";


/* =====================================================
   MENU LEVEL 4
   Source:
   core.menus

   Root Addon Module:
   - level = 4
   - parent_id = NULL
   - is_active = true
   - is_visible = true
===================================================== */

export interface AddonMenuType {

  id: string;

  label: string;

  key: string;

  icon?: string | null;

  route?: string | null;

  module?: string | null;

  level: number;

  parent_id?: string | null;

  is_active: boolean;

  is_visible?: boolean;

  description?: string | null;

}


/* =====================================================
   ADDON MODULE

   Source:
   master.addon_modules

   Registry Addon Module.

   Tidak menjadi sumber dropdown.
===================================================== */

export interface AddonModuleRecord {

  id: string;

  kode: string;

  nama: string;

  description?: string | null;

  icon?: string | null;

  module_key?: string | null;

  is_active: boolean;

  created_at?: string;

  updated_at?: string;

}


/* =====================================================
   PRICING RECORD

   Source:
   master.pricing_addon_modules
===================================================== */

export interface PricingAddonRecord {

  id: string;

  addon_module_id: string;

  billing_cycle: BillingCycle;

  price: number;

  discount_rp: number;

  discount_pct: number;

  final_price: number;

  is_active: boolean;

  created_at?: string;

  updated_at?: string;

}


/* =====================================================
   ROW

   Gabungan:

   core.menus
        +
   master.addon_modules
        +
   master.pricing_addon_modules

   CATATAN:

   addonModuleId boleh undefined karena
   menu Level 4 dapat sudah ada di
   core.menus sebelum registry
   master.addon_modules dibuat.
===================================================== */

export interface PricingAddonRowType {

  addonModuleId?: string;

  menuId: string;

  menuNama: string;

  menuKey: string;

  menuIcon?: string;

  menuRoute?: string;

  menuDescription?: string;

  parentId?: string;

  moduleKey?: string;

  yearlyId?: string;

  monthlyId?: string;

  hargaTahunan?: number;

  hargaBulanan?: number;

  isActive: boolean;

}


/* =====================================================
   FORM

   User memilih MENU LEVEL 4.

   addonModuleId boleh kosong pada awal.

   Backend akan resolve/create registry
   master.addon_modules berdasarkan:

   core.menus.module
===================================================== */

export interface PricingAddonFormData {

  menuId: string;

  addonModuleId?: string;

  hargaTahunan: number;

  hargaBulanan: number;

}


/* =====================================================
   CREATE PAYLOAD

   Backend menerima addon_module_id
   setelah menu berhasil di-resolve
   menjadi Addon Module.
===================================================== */

export interface CreatePricingAddonPayload {

  addon_module_id: string;

  billing_cycle: BillingCycle;

  price: number;

  discount_rp: number;

  discount_pct: number;

  final_price: number;

  is_active?: boolean;

}


/* =====================================================
   UPDATE PAYLOAD
===================================================== */

export interface UpdatePricingAddonPayload {

  addon_module_id?: string;

  billing_cycle?: BillingCycle;

  price?: number;

  discount_rp?: number;

  discount_pct?: number;

  final_price?: number;

  is_active?: boolean;

}


/* =====================================================
   FORM PROPS
===================================================== */

export interface PricingAddonFormProps {

  addonMenus: AddonMenuType[];

  form: PricingAddonFormData;

  loading?: boolean;

  onChange: <
    K extends keyof PricingAddonFormData
  >(
    field: K,
    value: PricingAddonFormData[K],
  ) => void;

  onSubmit: () => void;

  onCancel: () => void;

}


/* =====================================================
   ROW PROPS
===================================================== */

export interface PricingAddonRowProps {

  item: PricingAddonRowType;

  index: number;

  onEdit: (
    item: PricingAddonRowType,
  ) => void;

  onDelete: (
    item: PricingAddonRowType,
  ) => void;

}


/* =====================================================
   LIST PROPS
===================================================== */

export interface PricingAddonListProps {

  items: PricingAddonRowType[];


  onEdit: (
    item: PricingAddonRowType,
  ) => void;

  onDelete: (
    item: PricingAddonRowType,
  ) => void;

}