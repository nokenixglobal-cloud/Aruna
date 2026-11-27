//==================================================================================
// apps\web\shared\base-features\expense-categories\utils\expense-categories.constants.ts
//==================================================================================

import type {
  ExpenseCategoryFormData,
  ExpenseTypeFormData,
} from "../types/expense-categories.types";


/* =====================================================
   DEFAULT CATEGORY FORM
===================================================== */

export const DEFAULT_EXPENSE_CATEGORY_FORM:
  Readonly<ExpenseCategoryFormData> = {

  name: "",

  description: "",

};


/* =====================================================
   DEFAULT TYPE FORM
===================================================== */

export const DEFAULT_EXPENSE_TYPE_FORM:
  Readonly<ExpenseTypeFormData> = {

  categoryId: "",

  name: "",

  description: "",

};


/* =====================================================
   COMPANY API
===================================================== */

export const EXPENSE_CATEGORIES_API =
  "/api/company/accounting/expense-categories";


export const EXPENSE_TYPES_API =
  "/api/company/accounting/expense-types";


/* =====================================================
   SYSTEM / MASTER API
===================================================== */

export const MASTER_EXPENSE_CATEGORIES_API =
  "/api/master/expense-categories";


export const MASTER_EXPENSE_TYPES_API =
  "/api/master/expense-types";


/* =====================================================
   COMPANY DEFAULT CONFIGURATION API
===================================================== */

/**
 * Endpoint untuk mengambil status data default
 * yang tersedia pada level COMPANY.
 */
export const EXPENSE_CATEGORIES_DEFAULT_STATUS_API =
  "/api/company/accounting/expense-categories/default-status";


/**
 * Endpoint untuk menggunakan data master sebagai
 * data default company.
 *
 * Proses dilakukan oleh backend:
 * MASTER → COMPANY
 */
export const USE_DEFAULT_EXPENSE_CATEGORIES_API =
  "/api/company/accounting/expense-categories/use-default";


/* =====================================================
   UI LABELS
===================================================== */

export const EXPENSE_CATEGORIES_DEFAULT_LABEL =
  "Gunakan Data Default";


export const EXPENSE_CATEGORIES_DEFAULT_DESCRIPTION =
  "Gunakan kategori dan jenis pengeluaran bawaan sistem.";


/* =====================================================
   SYSTEM MODE
===================================================== */

/**
 * Data default hanya dapat digunakan pada COMPANY.
 * SYSTEM / MASTER tidak menampilkan aksi ini.
 */
export const EXPENSE_CATEGORIES_SYSTEM_MODE =
  "SYSTEM" as const;


/* =====================================================
   COMPANY MODE
===================================================== */

export const EXPENSE_CATEGORIES_COMPANY_MODE =
  "COMPANY" as const;
