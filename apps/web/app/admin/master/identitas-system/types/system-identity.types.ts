// ============================================================
// apps/web/app/admin/master/identitas-system/types/system-identity.types.ts
// ============================================================

export interface SystemCompany {
  id?: string;

  code: string;
  name: string;

  logo_url?: string | null;
  description?: string | null;
  tagline?: string | null;

  alamat?: string | null;
  telepon?: string | null;
  email?: string | null;
  website?: string | null;

  instagram?: string | null;
  facebook?: string | null;
  tiktok?: string | null;
  youtube?: string | null;

  provinsi_id?: string | null;
  provinsi_name?: string | null;

  kabupaten_id?: string | null;
  kabupaten_name?: string | null;

  kecamatan_id?: string | null;
  kecamatan_name?: string | null;

  desa_id?: string | null;
  desa_name?: string | null;

  is_active: boolean;

  created_at?: string;
  updated_at?: string;
}

export interface SystemIdentityFormData {
  code: string;
  name: string;

  logo_url: string;
  description: string;
  tagline: string;

  alamat: string;
  telepon: string;
  email: string;
  website: string;

  instagram: string;
  facebook: string;
  tiktok: string;
  youtube: string;

  provinsi_id: string;
  provinsi_name: string;

  kabupaten_id: string;
  kabupaten_name: string;

  kecamatan_id: string;
  kecamatan_name: string;

  desa_id: string;
  desa_name: string;

  is_active: boolean;
}

export type SystemIdentityField =
  keyof SystemIdentityFormData;

export interface SystemIdentityPayload {
  code: string;
  name: string;

  logo_url: string | null;
  description: string | null;
  tagline: string | null;

  alamat: string | null;
  telepon: string | null;
  email: string | null;
  website: string | null;

  instagram: string | null;
  facebook: string | null;
  tiktok: string | null;
  youtube: string | null;

  provinsi_id: string | null;
  kabupaten_id: string | null;
  kecamatan_id: string | null;
  desa_id: string | null;

  is_active: boolean;
}

export const EMPTY_SYSTEM_IDENTITY_FORM: SystemIdentityFormData = {
  code: "",
  name: "",

  logo_url: "",
  description: "",
  tagline: "",

  alamat: "",
  telepon: "",
  email: "",
  website: "",

  instagram: "",
  facebook: "",
  tiktok: "",
  youtube: "",

  provinsi_id: "",
  provinsi_name: "",

  kabupaten_id: "",
  kabupaten_name: "",

  kecamatan_id: "",
  kecamatan_name: "",

  desa_id: "",
  desa_name: "",

  is_active: true,
};

export function companyToForm(
  company: SystemCompany | null,
): SystemIdentityFormData {
  if (!company) {
    return {
      ...EMPTY_SYSTEM_IDENTITY_FORM,
    };
  }

  return {
    code: company.code || "",
    name: company.name || "",

    logo_url: company.logo_url || "",
    description: company.description || "",
    tagline: company.tagline || "",

    alamat: company.alamat || "",
    telepon: company.telepon || "",
    email: company.email || "",
    website: company.website || "",

    instagram: company.instagram || "",
    facebook: company.facebook || "",
    tiktok: company.tiktok || "",
    youtube: company.youtube || "",

    provinsi_id: company.provinsi_id || "",
    provinsi_name: company.provinsi_name || "",

    kabupaten_id: company.kabupaten_id || "",
    kabupaten_name: company.kabupaten_name || "",

    kecamatan_id: company.kecamatan_id || "",
    kecamatan_name: company.kecamatan_name || "",

    desa_id: company.desa_id || "",
    desa_name: company.desa_name || "",

    is_active: company.is_active ?? true,
  };
}

export function formToPayload(
  form: SystemIdentityFormData,
): SystemIdentityPayload {
  return {
    code: form.code.trim(),
    name: form.name.trim(),

    logo_url: form.logo_url.trim() || null,
    description: form.description.trim() || null,
    tagline: form.tagline.trim() || null,

    alamat: form.alamat.trim() || null,
    telepon: form.telepon.trim() || null,
    email: form.email.trim() || null,
    website: form.website.trim() || null,

    instagram: form.instagram.trim() || null,
    facebook: form.facebook.trim() || null,
    tiktok: form.tiktok.trim() || null,
    youtube: form.youtube.trim() || null,

    provinsi_id: form.provinsi_id.trim() || null,
    kabupaten_id: form.kabupaten_id.trim() || null,
    kecamatan_id: form.kecamatan_id.trim() || null,
    desa_id: form.desa_id.trim() || null,

    is_active: form.is_active,
  };
}