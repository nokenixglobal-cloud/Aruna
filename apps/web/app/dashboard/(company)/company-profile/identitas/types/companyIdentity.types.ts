//=========================================================================================
//apps\web\app\dashboard\(company)\company-profile\identitas\types\companyIdentity.types.ts
//=========================================================================================

export type CompanyIdentity = {
  id: string;
  company_name: string;
  company_type_kode: string;
  company_type_name?: string | null;
  code?: string | null;
  npwp?: string | null;
  nib?: string | null;
  tagline?: string | null;
  company_logo?: string | null;
  company_email?: string | null;
  no_telp?: string | null;
  company_address?: string | null;
  postal_code?: string | null;
  provinsi_id?: string | null;
  provinsi_name?: string | null;
  kabupaten_id?: string | null;
  kabupaten_name?: string | null;
  kecamatan_id?: string | null;
  kecamatan_name?: string | null;
  desa_id?: string | null;
  desa_name?: string | null;
  website?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  tiktok?: string | null;
  status?: number | null;
  is_active?: boolean | null;
  legalitas_status?: string | null;
  tax_status?: string | null;
  verified_at?: string | null;
  updated_at?: string | null;
};

export type CompanyIdentityForm = {
  company_name: string;
  company_type_kode: string;
  tagline: string;
  company_email: string;
  no_telp: string;
  company_address: string;
  postal_code: string;
  provinsi_id: string;
  kabupaten_id: string;
  kecamatan_id: string;
  desa_id: string;
  website: string;
  instagram: string;
  facebook: string;
  tiktok: string;
};

export type CompanyTypeOption = { value: string; label: string };
