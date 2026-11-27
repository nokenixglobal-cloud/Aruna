//==============================================================================
// apps\web\shared\base-features\income-categories\types\income-categories.types.ts
//==============================================================================

/* =====================================================
   MODE
===================================================== */

export type IncomeCategoriesMode =
  | "SYSTEM"
  | "COMPANY";


/* =====================================================
   INCOME TYPE
===================================================== */

export interface IncomeType {

  id: string;

  categoryId: string;

  /**
   * ID jenis pemasukan master.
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
   INCOME CATEGORY
===================================================== */

export interface IncomeCategory {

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

  types: IncomeType[];

}


/* =====================================================
   CATEGORY FORM
===================================================== */

export interface IncomeCategoryFormData {

  name: string;

  description: string;

}


/* =====================================================
   TYPE FORM
===================================================== */

export interface IncomeTypeFormData {

  categoryId: string;

  name: string;

  description: string;

}


/* =====================================================
   ACTION TARGET
===================================================== */

export type IncomeCategoryEntity =
  | "kategori"
  | "jenis";


export type IncomeCategoryAction =
  | "toggle"
  | "delete";


export interface IncomeCategoryActionTarget {

  id: string;

  entity: IncomeCategoryEntity;

  action: IncomeCategoryAction;

  nextStatus?: boolean;

}


/* =====================================================
   CATEGORY PAYLOAD
===================================================== */

export interface CreateIncomeCategoryPayload {

  name: string;

  description?: string;

}


export interface UpdateIncomeCategoryPayload {

  name?: string;

  description?: string;

  is_active?: boolean;

}


/* =====================================================
   TYPE PAYLOAD
===================================================== */

export interface CreateIncomeTypePayload {

  categoryId: string;

  name: string;

  description?: string;

}


export interface UpdateIncomeTypePayload {

  categoryId?: string;

  name?: string;

  description?: string;

  is_active?: boolean;

}


/* =====================================================
   SERVICE OPTIONS
===================================================== */

export interface IncomeCategoriesServiceOptions {

  mode: IncomeCategoriesMode;

}


/* =====================================================
   HOOK OPTIONS
===================================================== */

export interface UseIncomeCategoriesOptions {

  mode?: IncomeCategoriesMode;

}


/* =====================================================
   API RESPONSE
===================================================== */

export interface IncomeCategoryApiResponse {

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

  types?: IncomeTypeApiResponse[];

}


export interface IncomeTypeApiResponse {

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

export interface IncomeCategoriesDefaultStatus {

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

export interface UseIncomeCategoriesDefaultPayload {

  mode: IncomeCategoriesMode;

}


/* =====================================================
   DEFAULT DATA RESPONSE
===================================================== */

export interface UseIncomeCategoriesDefaultResponse {

  success: boolean;

  categories: IncomeCategory[];

  status: IncomeCategoriesDefaultStatus;

}