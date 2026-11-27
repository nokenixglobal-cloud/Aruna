//==========================================================================================
//apps\mobile\src\features\company\company-profile\identitas\types\company-identity.types.ts
//==========================================================================================
export type CompanyIdentity = {
  id: string; company_name: string; company_type_kode: string; company_type_name?: string | null; code?: string | null; npwp?: string | null; nib?: string | null; tagline?: string | null; company_logo?: string | null; company_email?: string | null; no_telp?: string | null; company_address?: string | null; postal_code?: string | null; latitude?: number | null; longitude?: number | null;
  provinsi_id?: string | null; provinsi_name?: string | null; kabupaten_id?: string | null; kabupaten_name?: string | null; kecamatan_id?: string | null; kecamatan_name?: string | null; desa_id?: string | null; desa_name?: string | null; website?: string | null; instagram?: string | null; facebook?: string | null; tiktok?: string | null; status?: number | null; is_active?: boolean | null; legalitas_status?: string | null; tax_status?: string | null; verified_at?: string | null; updated_at?: string | null;
};
export type CompanyIdentityForm = Pick<CompanyIdentity, 'company_name' | 'company_type_kode'> & { tagline: string; company_email: string; no_telp: string; company_address: string; postal_code: string; provinsi_id: string; kabupaten_id: string; kecamatan_id: string; desa_id: string; website: string; instagram: string; facebook: string; tiktok: string; company_logo?: string | null; latitude: number | null; longitude: number | null };
export type CompanyTypeOption = { value: string; label: string };
export type CompanyIdentityRegionLevel = 'provinsi' | 'kabupaten' | 'kecamatan' | 'desa';
export type CompanyIdentityRegion = { id: string; name: string };
