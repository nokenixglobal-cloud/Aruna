// ============================================================
// apps/web/app/admin/marketplace/sponsors/types/sponsors.types.ts
// ============================================================

export interface SystemSponsor {
  id: string;
  code: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  website: string | null;

  // Sponsor wajib memiliki cakupan provinsi.
  provinsi_id: string;
  provinsi_name?: string | null;

  sort_order: number;
  is_active: boolean;

  created_at: string;
  updated_at: string;
}

export interface SystemSponsorFormData {
  code: string;
  name: string;
  description: string;
  logo_url: string;
  website: string;
  provinsi_id: string;
  is_active: boolean;
}

export interface SystemSponsorPayload {
  code: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  website: string | null;
  provinsi_id: string;
  is_active: boolean;
}

export const EMPTY_SYSTEM_SPONSOR_FORM: SystemSponsorFormData = {
  code: "",
  name: "",
  description: "",
  logo_url: "",
  website: "",
  provinsi_id: "",
  is_active: true,
};

export function sponsorToForm(
  sponsor: SystemSponsor,
): SystemSponsorFormData {
  return {
    code: sponsor.code ?? "",
    name: sponsor.name ?? "",
    description: sponsor.description ?? "",
    logo_url: sponsor.logo_url ?? "",
    website: sponsor.website ?? "",
    provinsi_id: sponsor.provinsi_id ?? "",
    is_active: sponsor.is_active ?? true,
  };
}

export function formToSponsorPayload(
  form: SystemSponsorFormData,
): SystemSponsorPayload {
  return {
    code: form.code.trim().toUpperCase(),
    name: form.name.trim(),
    description: form.description.trim() || null,
    logo_url: form.logo_url.trim() || null,
    website: form.website.trim() || null,
    provinsi_id: form.provinsi_id.trim(),
    is_active: form.is_active,
  };
}