//=======================================================================================
// apps\web\app\dashboard\(company)\company-profile\unit-usaha\types\companyUnit.types.ts
//=======================================================================================


export type CompanyUnit = {
  unit_uuid: string;
  company_id?: string;
  unit_name?: string | null;
  slug?: string | null;
  tagline?: string | null;
  description?: string | null;
  unit_address?: string | null;
  unit_logo?: string | null;
  banner?: string | null;
  email?: string | null;
  telepon?: string | null;
  jam_buka?: string | null;
  jam_tutup?: string | null;
  is_active?: boolean;
  provinsi_id?: string | null;
  provinsi_name?: string | null;
  kabupaten_id?: string | null;
  kabupaten_name?: string | null;
  kecamatan_id?: string | null;
  kecamatan_name?: string | null;
  desa_id?: string | null;
  desa_name?: string | null;
  bidang_usaha_id?: string | null;
  shipping_postal_code?: string | null;
  shipping_latitude?: number | string | null;
  shipping_longitude?: number | string | null;
  bank_name?: string | null;
  bank_account?: string | null;
  bank_holder?: string | null;
  bidang_usaha?: unknown;
  provinsi?: { id?: string; name?: string } | null;
  kabupaten?: { id?: string; name?: string } | null;
  kecamatan?: { id?: string; name?: string } | null;
  desa?: { id?: string; name?: string } | null;
  bank_accounts?: unknown[];
  payment_methods?: unknown[];
  instagram?: string | null;
  facebook?: string | null;
  tiktok?: string | null;
};
