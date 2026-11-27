//=======================================================================================
//
//=======================================================================================
export type TenantIdentity = {
  id: string;
  name: string;
  sector_uuid?: string | null;
  tagline?: string | null;
  sector_name?: string | null;
  logo_url?: string | null;
  description?: string | null;
  jam_buka?: string | null;
  jam_tutup?: string | null;
  alamat_detail?: string | null;
  shipping_postal_code?: string | null;
  shipping_latitude?: number | string | null;
  shipping_longitude?: number | string | null;
  provinsi_id?: string | null;
  provinsi_name?: string | null;
  kabupaten_id?: string | null;
  kabupaten_name?: string | null;
  kecamatan_id?: string | null;
  kecamatan_name?: string | null;
  desa_id?: string | null;
  desa_name?: string | null;
  telepon?: string | null;
  email?: string | null;
  facebook?: string | null;
  instagram?: string | null;
  tiktok?: string | null;
};

export type TenantIdentityFormValues = TenantIdentity;
export type TenantIdentityUpdatePayload = Partial<Omit<TenantIdentityFormValues,
  'id' | 'sector_name' | 'provinsi_name' | 'kabupaten_name' | 'kecamatan_name' | 'desa_name'>> & { bidang_usaha_id?: string | null };
export type TenantRegion = { id: string; name: string };
export type TenantRegionLevel = 'provinsi' | 'kabupaten' | 'kecamatan' | 'desa';
