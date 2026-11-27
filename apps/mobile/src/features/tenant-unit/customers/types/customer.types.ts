//======================================================================
//apps\mobile\src\features\tenant-unit\customers\types\customer.types.ts
//======================================================================
export type CustomerMode = 'TENANT' | 'UNIT' | 'COMPANY';
export type CustomerScope = CustomerMode;

export type Customer = {
  id: string;
  tenant_id?: string | null;
  company_id?: string | null;
  unit_uuid?: string | null;
  user_id?: string | null;
  customer_type_id?: string | null;
  customer_type?: { id: string; name: string; code?: string | null; description?: string | null; default_discount?: number | null; credit_limit?: number | null; payment_term?: number | null; is_active?: boolean } | null;
  anggota_id?: string | null;
  code?: string | null;
  name: string;
  legal_name?: string | null;
  phone: string;
  email?: string | null;
  address?: string | null;
  npwp?: string | null;
  nib?: string | null;
  birth_date?: string | null;
  established_date?: string | null;
  gender?: string | null;
  is_company?: boolean;
  pic_name?: string | null;
  pic_phone?: string | null;
  bank_name?: string | null;
  bank_account?: string | null;
  bank_account_name?: string | null;
  tags?: string[] | null;
  notes?: string | null;
  credit_limit?: number | null;
  payment_term?: number | null;
  total_transaction?: number | null;
  loyalty_point?: number | null;
  last_transaction_date?: string | null;
  document_urls?: string[] | null;
  is_active?: boolean;
  is_default?: boolean;
  source?: string | null;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
};

export type CustomerTypeOption = {
  id: string;
  name: string;
  code?: string | null;
  description?: string | null;
  default_discount?: number | null;
  credit_limit?: number | null;
  payment_term?: number | null;
  is_active?: boolean;
  unit_uuid?: string | null;
};

export type CustomerUnit = { id: string; nama_unit?: string | null; kode_unit?: string | null };

export type CustomerFormValues = {
  name: string;
  legal_name: string;
  phone: string;
  email: string;
  address: string;
  code: string;
  customer_type_id: string;
  npwp: string;
  nib: string;
  pic_name: string;
  pic_phone: string;
  bank_name: string;
  bank_account: string;
  bank_account_name: string;
  document_urls: string[];
  tags: string[] | null;
  notes: string;
  is_active: boolean;
  is_default: boolean;
  is_company: boolean;
  anggota_id: string;
  source: string;
  birth_date: string;
  established_date: string;
  gender: string;
};

export type CustomerSavePayload = CustomerFormValues & {
  id?: string;
  tenant_id?: string | null;
  company_id?: string | null;
  unit_uuid?: string | null;
};

export type CustomerListParams = {
  mode: CustomerMode;
  token: string;
  tenantId?: string | null;
  companyId?: string | null;
  unitUuid?: string | null;
  search?: string;
  isActive?: boolean;
};

export type CustomerQuery = CustomerListParams & { contextUuid?: string; activeOnly?: boolean };

export const EMPTY_CUSTOMER_FORM: CustomerFormValues = {
  name: '', legal_name: '', phone: '', email: '', address: '', code: '', customer_type_id: '',
  npwp: '', nib: '', pic_name: '', pic_phone: '', bank_name: '', bank_account: '', bank_account_name: '',
  document_urls: [], tags: null, notes: '', is_active: true, is_default: false, is_company: false,
  anggota_id: '', source: 'manual', birth_date: '', established_date: '', gender: '',
};
