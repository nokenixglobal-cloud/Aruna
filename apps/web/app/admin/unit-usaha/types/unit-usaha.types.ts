//============================================================
// apps/web/app/admin/unit-usaha/types/unit-usaha.types.ts
//============================================================

/**
 * Status Unit Usaha
 */
export type UnitUsahaStatus = "active" | "inactive" | "pending";

/**
 * Entity Unit Usaha
 */
export interface UnitUsaha {
  id: string;
  company_id?: string;
  nama_perusahaan: string;
  bidang_usaha: string;
  provinsi_id?: string | null;
  kabupaten_id?: string | null;
  provinsi?: string | null;
  kabupaten?: string | null;
  nama_unit: string;
  alamat_unit?: string | null;
  unit_is_active: boolean;
  company_is_active: boolean;
  unit_deactivated_at?: string | null;
  deletion_eligible: boolean;
  subscription_billing_cycle?: string | null;
  subscription_started_at?: string | null;
  subscription_amount?: number | string | null;
  amount_from_current_price: boolean;
  payment_due_at?: string | null;
  created_at?: string | null;
  status: UnitUsahaStatus;
}

export interface UnitUsahaDetail extends UnitUsaha {
  company_name?: string | null;
  company_type_kode?: string | null;
  company_email?: string | null;
  company_phone?: string | null;
  company_owner_name?: string | null;
  company_owner_email?: string | null;
  company_owner_phone?: string | null;
  unit_user_name?: string | null;
  unit_user_email?: string | null;
  unit_user_phone?: string | null;
  slug?: string | null;
  tagline?: string | null;
  description?: string | null;
  unit_logo?: string | null;
  banner?: string | null;
  jam_buka?: string | null;
  jam_tutup?: string | null;
  provinsi?: string | null;
  kabupaten?: string | null;
  kecamatan?: string | null;
  desa?: string | null;
  shipping_postal_code?: string | null;
  shipping_latitude?: number | string | null;
  shipping_longitude?: number | string | null;
  telepon?: string | null;
  email?: string | null;
  facebook?: string | null;
  instagram?: string | null;
  tiktok?: string | null;
  bidang_usaha_id?: string | null;
  bidang_usaha_name?: string | null;
  bank_name?: string | null;
  bank_account?: string | null;
  bank_holder?: string | null;
  is_identity_final?: boolean;
  identity_locked_at?: string | null;
  company_deactivated_at?: string | null;
  updated_at?: string | null;
  bank_accounts?: Array<Record<string, unknown>>;
  payment_methods?: Array<Record<string, unknown>>;
}

/**
 * API Response
 */
export interface UnitUsahaResponse {
  success?: boolean;
  message?: string;
  data: UnitUsaha[];
}

/**
 * Filter State
 */
export interface UnitUsahaFilter {
  search: string;
  bidangUsaha: string;
  status: "all" | "active" | "inactive";
  kabupatenId: string;
}

export interface UnitUsahaSelectOption {
  id: string;
  name: string;
}

/**
 * Dashboard Statistics
 */
export interface UnitUsahaStatistics {
  total: number;
  active: number;
  inactive: number;
  companies: number;
}
