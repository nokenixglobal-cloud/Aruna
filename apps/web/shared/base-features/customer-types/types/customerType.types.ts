//================================================================
// apps\web\shared\base-features\customer-types\types\customerType.types.ts
//================================================================

/* =====================================================
   CUSTOMER TYPE
===================================================== */

export type CustomerType = {
  id: string;

  /* ================= OWNERSHIP ================= */

  /*
   * Company-owned:
   *   company_id = UUID
   *   tenant_id = null
   *
   * Tenant-owned:
   *   company_id = null
   *   tenant_id = UUID
   */
  company_id?: string | null;

  tenant_id?: string | null;

  /*
   * Hanya digunakan untuk Customer Type
   * milik Company.
   *
   * Tenant tidak memiliki unit.
   */
  unit_uuid?: string | null;

  /* ================= BASIC ================= */

  name: string;

  code?: string | null;

  description?: string | null;

  /* ================= COMMERCIAL ================= */

  default_discount?: number | null;

  credit_limit?: number | null;

  payment_term?: number | null;

  /* ================= STATUS ================= */

  is_active?: boolean;

  /* ================= TIMESTAMP ================= */

  created_at?: string;

  updated_at?: string;

  deleted_at?: string | null;

  /* ================= RELATION ================= */

  unit?: {
    id: string;

    nama_unit?: string | null;

    kode_unit?: string | null;
  } | null;
};


/* =====================================================
   CUSTOMER TYPE UNIT
===================================================== */

export type CustomerTypeUnit = {
  id: string;

  nama_unit?: string | null;

  kode_unit?: string | null;
};


/* =====================================================
   CUSTOMER TYPE MODE
===================================================== */

export type CustomerTypeMode =
  | "COMPANY"
  | "TENANT";


/* =====================================================
   FORM VALUES

   COMPANY:
     - unit_uuid boleh diisi
     - unit_uuid kosong berarti Customer Type
       global milik Company

   TENANT:
     - unit_uuid harus kosong / null
     - ownership tenant diberikan oleh context
===================================================== */

export type CustomerTypeFormValues = {
  unit_uuid?: string | null;

  name: string;

  code: string;

  description: string;

  default_discount: number;

  credit_limit: number;

  payment_term: number;

  is_active: boolean;
};


/* =====================================================
   LIST PARAMS
===================================================== */

export type CustomerTypeListParams = {
  /*
   * Digunakan pada COMPANY mode.
   */
  companyId?: string | null;

  /*
   * Digunakan pada TENANT mode.
   */
  tenantId?: string | null;

  /*
   * Digunakan pada COMPANY mode jika ingin
   * mengambil Customer Type untuk unit tertentu.
   *
   * Tenant tidak menggunakan unitUuid.
   */
  unitUuid?: string | null;

  search?: string;

  isActive?: boolean;
};


/* =====================================================
   RESPONSE
===================================================== */

export type CustomerTypeResponse = {
  success?: boolean;

  count?: number;

  data?: CustomerType[];

  customerType?: CustomerType;

  message?: string;
};


/* =====================================================
   SAVE PAYLOAD
===================================================== */

export type CustomerTypeSavePayload =
  CustomerTypeFormValues & {
    id?: string;

    /*
     * COMPANY ownership.
     */
    company_id?: string | null;

    /*
     * TENANT ownership.
     */
    tenant_id?: string | null;
  };


/* =====================================================
   UNIT GROUP

   Hanya digunakan pada COMPANY mode.

   Unit Usaha
     ├── Customer Type
     ├── Customer Type
     └── Customer Type

   TENANT mode tidak menggunakan grouping unit.
===================================================== */

export type CustomerTypeUnitGroup = {
  unit: CustomerTypeUnit;

  customerTypes: CustomerType[];
};


/* =====================================================
   EMPTY FORM
===================================================== */

export const EMPTY_CUSTOMER_TYPE_FORM:
  CustomerTypeFormValues = {
  unit_uuid: null,

  name: "",

  code: "",

  description: "",

  default_discount: 0,

  credit_limit: 0,

  payment_term: 0,

  is_active: true,
};