//====================================================
// apps\web\shared\unit-features\customers\types\customer.types.ts
//====================================================

/* =====================================================
   CUSTOMER MODE
===================================================== */

export type CustomerMode =
  | "COMPANY"
  | "UNIT"
  | "TENANT";


/* =====================================================
   CUSTOMER
===================================================== */

export type Customer = {
  id: string;

  /* ================= OWNERSHIP ================= */

  /*
   * TENANT:
   *   tenant_id = UUID
   *   company_id = null
   *   unit_uuid = null
   *
   * COMPANY / UNIT:
   *   tenant_id = null
   *   company_id = UUID
   *   unit_uuid = UUID
   */

  tenant_id?: string | null;

  company_id?: string | null;

  unit_uuid?: string | null;

  user_id?: string | null;


  /* ================= RELATION ================= */

  customer_type_id?: string | null;

  customer_type?: {
    id: string;

    name: string;

    code?: string | null;

    description?: string | null;

    default_discount?: number | null;

    credit_limit?: number | null;

    payment_term?: number | null;

    is_active?: boolean;
  } | null;

  anggota_id?: string | null;


  /* ================= BASIC ================= */

  code?: string | null;

  name: string;

  legal_name?: string | null;

  /*
   * Wajib pada backend / database.
   */
  phone: string;

  email?: string | null;

  address?: string | null;


  /* ================= LEGALITAS ================= */

  npwp?: string | null;

  nib?: string | null;


  /* ================= PROFILE ================= */

  birth_date?: string | null;

  established_date?: string | null;

  gender?: string | null;

  is_company?: boolean;


  /* ================= PIC ================= */

  pic_name?: string | null;

  pic_phone?: string | null;


  /* ================= BANK ================= */

  bank_name?: string | null;

  bank_account?: string | null;

  bank_account_name?: string | null;


  /* ================= BUSINESS ================= */

  tags?: string[] | null;

  notes?: string | null;

  credit_limit?: number | null;

  payment_term?: number | null;

  total_transaction?: number | null;

  loyalty_point?: number | null;

  last_transaction_date?: string | null;


  /* ================= DOCUMENT ================= */

  document_urls?: string[] | null;


  /* ================= STATUS ================= */

  is_active?: boolean;

  is_default?: boolean;


  /* ================= SOURCE ================= */

  source?: string | null;


  /* ================= TIMESTAMP ================= */

  created_at?: string;

  updated_at?: string;

  deleted_at?: string | null;
};


/* =====================================================
   CUSTOMER TYPE OPTION
===================================================== */

export type CustomerTypeOption = {
  id: string;

  name: string;

  code?: string | null;

  description?: string | null;

  default_discount?: number | null;

  credit_limit?: number | null;

  payment_term?: number | null;

  is_active?: boolean;
};


/* =====================================================
   CUSTOMER UNIT
===================================================== */

export type CustomerUnit = {
  id: string;

  nama_unit?: string | null;

  kode_unit?: string | null;
};


/* =====================================================
   CUSTOMER UNIT GROUP
===================================================== */

export type CustomerUnitGroup = {
  unit: CustomerUnit;

  customers: Customer[];
};


/* =====================================================
   FORM VALUES
===================================================== */

export type CustomerFormValues = {
  /* ================= BASIC ================= */

  name: string;

  legal_name?: string;

  phone: string;

  email?: string;

  address?: string;

  code?: string;


  /* ================= CUSTOMER TYPE ================= */

  customer_type_id: string;


  /* ================= LEGALITAS ================= */

  npwp?: string;

  nib?: string;


  /* ================= PIC ================= */

  pic_name?: string;

  pic_phone?: string;


  /* ================= BANK ================= */

  bank_name?: string;

  bank_account?: string;

  bank_account_name?: string;


  /* ================= DOCUMENT ================= */

  document_urls: string[];


  /* ================= BUSINESS ================= */

  tags?: string[] | null;

  notes?: string;


  /* ================= STATUS ================= */

  is_active: boolean;

  is_default: boolean;

  is_company: boolean;


  /* ================= RELATION ================= */

  anggota_id?: string;


  /* ================= SOURCE ================= */

  source: string;


  /* ================= PROFILE ================= */

  birth_date?: string;

  established_date?: string;

  gender?: string;
};


/* =====================================================
   LIST PARAMS
===================================================== */

export type CustomerListParams = {
  /*
   * Digunakan TENANT mode.
   */
  tenantId?: string | null;

  /*
   * Digunakan COMPANY / UNIT mode.
   */
  companyId?: string | null;

  /*
   * Digunakan COMPANY / UNIT mode.
   *
   * Wajib untuk scope customer Company/Unit.
   */
  unitUuid?: string | null;

  search?: string;

  isActive?: boolean;
};


/* =====================================================
   RESPONSE
===================================================== */

export type CustomerResponse = {
  success?: boolean;

  count?: number;

  data?: Customer[];

  customer?: Customer;

  message?: string;
};


/* =====================================================
   SAVE PAYLOAD
===================================================== */

export type CustomerSavePayload =
  CustomerFormValues & {
    id?: string;

    /*
     * TENANT ownership.
     */
    tenant_id?: string | null;

    /*
     * COMPANY / UNIT ownership.
     */
    company_id?: string | null;

    unit_uuid?: string | null;
  };


/* =====================================================
   EMPTY FORM
===================================================== */

export const EMPTY_CUSTOMER_FORM:
  CustomerFormValues = {
  /* ================= BASIC ================= */

  name: "",

  legal_name: "",

  phone: "",

  email: "",

  address: "",

  code: "",


  /* ================= CUSTOMER TYPE ================= */

  customer_type_id: "",


  /* ================= LEGALITAS ================= */

  npwp: "",

  nib: "",


  /* ================= PIC ================= */

  pic_name: "",

  pic_phone: "",


  /* ================= BANK ================= */

  bank_name: "",

  bank_account: "",

  bank_account_name: "",


  /* ================= DOCUMENT ================= */

  document_urls: [],


  /* ================= BUSINESS ================= */

  tags: null,

  notes: "",


  /* ================= STATUS ================= */

  is_active: true,

  is_default: false,

  is_company: false,


  /* ================= RELATION ================= */

  anggota_id: "",


  /* ================= SOURCE ================= */

  source: "manual",


  /* ================= PROFILE ================= */

  birth_date: "",

  established_date: "",

  gender: "",
};

