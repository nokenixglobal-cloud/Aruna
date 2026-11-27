//=======================================================================================
//apps\mobile\src\features\company\company-profile\unit-usaha\types\company-unit.types.ts
//=======================================================================================
export type CompanyUnit = {
  unit_uuid: string; company_id?: string; unit_name?: string | null; slug?: string | null; tagline?: string | null; description?: string | null; unit_address?: string | null; unit_logo?: string | null; banner?: string | null; email?: string | null; telepon?: string | null; jam_buka?: string | null; jam_tutup?: string | null; is_active?: boolean;
  provinsi_id?: string | null; provinsi_name?: string | null; kabupaten_id?: string | null; kabupaten_name?: string | null; kecamatan_id?: string | null; kecamatan_name?: string | null; desa_id?: string | null; desa_name?: string | null; bidang_usaha_id?: string | null; bidang_usaha?: any; shipping_postal_code?: string | null; shipping_latitude?: number | string | null; shipping_longitude?: number | string | null; bank_name?: string | null; bank_account?: string | null; bank_holder?: string | null; instagram?: string | null; facebook?: string | null; tiktok?: string | null; [key: string]: unknown;
};

export type CompanyUnitRegionLevel = 'provinsi' | 'kabupaten' | 'kecamatan' | 'desa';
export type CompanyUnitRegion = { id: string; name: string };
export type CompanyUnitAddressLookup = { formatted_address: string | null; components: { province: string | null; kabupaten: string | null; kecamatan: string | null; desa: string | null; postal_code: string | null } };
