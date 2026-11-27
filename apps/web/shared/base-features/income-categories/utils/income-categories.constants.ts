//==================================================================================
// apps\web\shared\base-features\income-categories\utils\income-categories.constants.ts
//==================================================================================

import type {
  IncomeCategoryFormData,
  IncomeTypeFormData,
} from "../types/income-categories.types";


/* =====================================================
   DEFAULT CATEGORY FORM
===================================================== */

export const DEFAULT_INCOME_CATEGORY_FORM:
  Readonly<IncomeCategoryFormData> = {

  name: "",

  description: "",

};


/* =====================================================
   DEFAULT TYPE FORM
===================================================== */

export const DEFAULT_INCOME_TYPE_FORM:
  Readonly<IncomeTypeFormData> = {

  categoryId: "",

  name: "",

  description: "",

};


/* =====================================================
   COMPANY API
===================================================== */

export const INCOME_CATEGORIES_API =
  "/api/company/accounting/income-categories";


export const INCOME_TYPES_API =
  "/api/company/accounting/income-types";


/* =====================================================
   SYSTEM / MASTER API
===================================================== */

export const MASTER_INCOME_CATEGORIES_API =
  "/api/master/income-categories";


export const MASTER_INCOME_TYPES_API =
  "/api/master/income-types";


/* =====================================================
   COMPANY DEFAULT CONFIGURATION API
===================================================== */

/**
 * Endpoint untuk mengambil status data default
 * yang tersedia pada level COMPANY.
 */
export const INCOME_CATEGORIES_DEFAULT_STATUS_API =
  "/api/company/accounting/income-categories/default-status";


/**
 * Endpoint untuk menggunakan data master sebagai
 * data default company.
 *
 * Proses dilakukan oleh backend:
 * MASTER → COMPANY
 */
export const USE_DEFAULT_INCOME_CATEGORIES_API =
  "/api/company/accounting/income-categories/use-default";


/* =====================================================
   UI LABELS
===================================================== */

export const INCOME_CATEGORIES_DEFAULT_LABEL =
  "Gunakan Data Default";


export const INCOME_CATEGORIES_DEFAULT_DESCRIPTION =
  "Gunakan kategori dan jenis pemasukan bawaan sistem.";


/* =====================================================
   SYSTEM MODE
===================================================== */

/**
 * Data default hanya dapat digunakan pada COMPANY.
 * SYSTEM / MASTER tidak menampilkan aksi ini.
 */
export const INCOME_CATEGORIES_SYSTEM_MODE =
  "SYSTEM" as const;


/* =====================================================
   COMPANY MODE
===================================================== */

export const INCOME_CATEGORIES_COMPANY_MODE =
  "COMPANY" as const;