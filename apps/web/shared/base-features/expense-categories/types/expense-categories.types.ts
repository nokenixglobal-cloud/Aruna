//==============================================================================
// apps\web\shared\base-features\expense-categories\types\expense-categories.types.ts
//==============================================================================

/* =====================================================
   MODE
===================================================== */

export type ExpenseCategoriesMode =
  | "SYSTEM"
  | "COMPANY";


/* =====================================================
   EXPENSE TYPE
===================================================== */

export interface ExpenseType {

  id: string;

  categoryId: string;

  /**
   * ID jenis pengeluaran master.
   *
   * Terisi jika data company berasal dari
   * konfigurasi data master.
   */
  masterTypeId?: string | null;

  name: string;

  description?: string;

  isActive: boolean;

}


/* =====================================================
   EXPENSE CATEGORY
===================================================== */

export interface ExpenseCategory {

  id: string;

  /**
   * ID kategori master.
   *
   * Terisi jika data company berasal dari
   * konfigurasi data master.
   */
  masterCategoryId?: string | null;

  name: string;

  description?: string;

  isActive: boolean;

  types: ExpenseType[];

}


/* =====================================================
   CATEGORY FORM
===================================================== */

export interface ExpenseCategoryFormData {

  name: string;

  description: string;

}


/* =====================================================
   TYPE FORM
===================================================== */

export interface ExpenseTypeFormData {

  categoryId: string;

  name: string;

  description: string;

}


/* =====================================================
   ACTION TARGET
===================================================== */

export type ExpenseCategoryEntity =
  | "kategori"
  | "jenis";


export type ExpenseCategoryAction =
  | "toggle"
  | "delete";


export interface ExpenseCategoryActionTarget {

  id: string;

  entity: ExpenseCategoryEntity;

  action: ExpenseCategoryAction;

  nextStatus?: boolean;

}


/* =====================================================
   CATEGORY PAYLOAD
===================================================== */

export interface CreateExpenseCategoryPayload {

  name: string;

  description?: string;

}


export interface UpdateExpenseCategoryPayload {

  name?: string;

  description?: string;

  is_active?: boolean;

}


/* =====================================================
   TYPE PAYLOAD
===================================================== */

export interface CreateExpenseTypePayload {

  categoryId: string;

  name: string;

  description?: string;

}


export interface UpdateExpenseTypePayload {

  categoryId?: string;

  name?: string;

  description?: string;

  is_active?: boolean;

}


/* =====================================================
   SERVICE OPTIONS
===================================================== */

export interface ExpenseCategoriesServiceOptions {

  mode: ExpenseCategoriesMode;

}


/* =====================================================
   HOOK OPTIONS
===================================================== */

export interface UseExpenseCategoriesOptions {

  mode?: ExpenseCategoriesMode;

}


/* =====================================================
   API RESPONSE
===================================================== */

export interface ExpenseCategoryApiResponse {

  id: string;

  name: string;

  description?: string | null;

  /**
   * Relasi ke master category.
   */
  master_category_id?: string | null;

  masterCategoryId?: string | null;

  is_active?: boolean;

  isActive?: boolean;

  types?: ExpenseTypeApiResponse[];

}


export interface ExpenseTypeApiResponse {

  id: string;

  category_id?: string;

  categoryId?: string;

  /**
   * Relasi ke master type.
   */
  master_type_id?: string | null;

  masterTypeId?: string | null;

  name: string;

  description?: string | null;

  is_active?: boolean;

  isActive?: boolean;

}


/* =====================================================
   DEFAULT DATA CONFIGURATION
===================================================== */

/**
 * Informasi konfigurasi data default pada level COMPANY.
 *
 * SYSTEM:
 *   Tidak menggunakan konfigurasi data default.
 *
 * COMPANY:
 *   Dapat memiliki data master yang belum digunakan,
 *   sebagian sudah digunakan, atau seluruhnya sudah digunakan.
 */

export interface ExpenseCategoriesDefaultStatus {

  /**
   * Apakah masih tersedia data master yang
   * belum digunakan oleh company.
   */
  hasAvailableDefaults: boolean;

  /**
   * Jumlah kategori master yang tersedia
   * untuk digunakan.
   */
  availableCategoryCount: number;

  /**
   * Jumlah jenis master yang tersedia
   * untuk digunakan.
   */
  availableTypeCount: number;

}


/* =====================================================
   DEFAULT DATA ACTION
===================================================== */

export interface UseExpenseCategoriesDefaultPayload {

  mode: ExpenseCategoriesMode;

}


/* =====================================================
   DEFAULT DATA RESPONSE
===================================================== */

export interface UseExpenseCategoriesDefaultResponse {

  success: boolean;

  categories: ExpenseCategory[];

  status: ExpenseCategoriesDefaultStatus;

}