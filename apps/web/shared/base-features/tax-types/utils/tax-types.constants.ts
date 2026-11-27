//============================================================================================
// apps/web/app/dashboard/(company)/keuangan/pengaturan/tax-types/utils/tax-types.constants.ts
//============================================================================================

/* =====================================================
   DEFAULT FORM
===================================================== */

export const DEFAULT_TAX_TYPE_FORM = {
  code: "",
  category: "PPN",
  type: "",
  rate: "",
  name: "",
  description: "",
  is_active: true,
} as const;


/* =====================================================
   API
===================================================== */

export const TAX_TYPES_API = {
  COMPANY: "/api/company/accounting/tax-types",
  SYSTEM: "/api/admin/system/tax-types",
} as const;
