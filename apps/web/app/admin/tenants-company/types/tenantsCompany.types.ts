//=================================================================
// apps/web/app/admin/tenants-company/types/tenantsCompany.types.ts
//=================================================================

export interface TenantCompany {
  id: string;
  owner_user_id?: string;
  nama_perusahaan: string;
  company_type?: string;
  alamat_perusahaan?: string;
  bidang_usaha?: string;
  jumlah_unit?: number;
  email?: string;
  email_perusahaan?: string;
  email_pemilik?: string;
  no_hp_pemilik?: string;
  telepon_perusahaan?: string;
  nama_pemilik?: string;
  company_logo?: string;
  tagline?: string;
  kabupaten_id?: string | null;
  kabupaten?: string | null;
  provinsi_id?: string | null;
  provinsi?: string | null;
  kecamatan?: string | null;
  desa?: string | null;
  postal_code?: string | null;
  units?: CompanyUnitSummary[];
  status_aktif?: number | string | null;
  is_active?: boolean;
  deactivated_at?: string | null;
  jumlah_unit_aktif?: number;
  deletion_eligible?: boolean;
  subscription_billing_cycle?: string | null;
  subscription_started_at?: string | null;
  subscription_amount?: number | string | null;
  amount_from_current_price?: boolean;
  payment_due_at?: string | null;

  status:
    | "Aktif"
    | "Tidak Aktif"
    | "Menunggu Approval";

  is_approved?: boolean;

  created_at?: string;
}

export interface CompanyUnitSummary {
  id: string;
  nama: string;
  alamat?: string | null;
  bidang_usaha_id?: string | null;
  bidang_usaha?: string | null;
  is_active?: boolean;
  subscription_billing_cycle?: string | null;
  subscription_started_at?: string | null;
  subscription_amount?: number | string | null;
  amount_from_current_price?: boolean;
  payment_due_at?: string | null;
}

export interface TenantsCompanyFilter {
  search: string;
  status: string;
  kabupatenId: string;
}

export interface TenantsCompanyStatistics {
  total: number;
  active: number;
  pending: number;
  inactive: number;
}
