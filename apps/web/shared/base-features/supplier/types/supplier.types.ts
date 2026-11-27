//===============================================================
// apps\web\shared\base-features\supplier\types\supplier.types.ts
//===============================================================

export type Supplier = {
  supplier_uuid: string;

  company_id?: string | null;
  tenant_id?: string | null;

  name: string;
  legal_name?: string | null;

  npwp?: string | null;
  nib?: string | null;

  phone?: string | null;
  email?: string | null;
  address?: string | null;

  pic_name?: string | null;
  pic_phone?: string | null;

  bank_name?: string | null;
  bank_account?: string | null;
  bank_account_name?: string | null;

  document_urls?: string[] | null;

  is_active?: boolean;

  notes?: string | null;

  created_at?: string;
  updated_at?: string;
};

export type SuppliersMode =
  | "COMPANY"
  | "TENANT";

export type SuppliersProps = {
  mode?: SuppliersMode;

  tenantId?: string;
  companyId?: string;

  title?: string;
  subtitle?: string;

  showBackButton?: boolean;
  onBack?: () => void;
};

export type SupplierActionType =
  | "delete"
  | "toggle";

export type SupplierFormData = {
  name: string;
  legal_name: string;
  npwp: string;
  nib: string;
  phone: string;
  email: string;
  address: string;
  pic_name: string;
  pic_phone: string;
  bank_name: string;
  bank_account: string;
  bank_account_name: string;
  document_urls: string[];
  is_active: boolean;
  notes: string;
};