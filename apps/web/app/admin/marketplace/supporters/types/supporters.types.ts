// ============================================================
// apps/web/app/admin/marketplace/supporters/types/supporters.types.ts
// ============================================================

export interface SystemSupporter {
  id: string;
  code: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  website: string | null;

  /**
   * NULL berarti organisasi tingkat nasional.
   * Terisi berarti organisasi tingkat provinsi.
   */
  provinsi_id: string | null;
  provinsi_name?: string | null;

  sort_order: number;
  is_active: boolean;

  created_at: string;
  updated_at: string;
}

export interface SystemSupporterFormData {
  code: string;
  name: string;
  description: string;
  logo_url: string;
  website: string;
  provinsi_id: string;
  is_active: boolean;
}

export interface SystemSupporterPayload {
  code: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  website: string | null;
  provinsi_id: string | null;
  is_active: boolean;
}

export const EMPTY_SYSTEM_SUPPORTER_FORM: SystemSupporterFormData = {
  code: "",
  name: "",
  description: "",
  logo_url: "",
  website: "",
  provinsi_id: "",
  is_active: true,
};

export function supporterToForm(
  supporter: SystemSupporter,
): SystemSupporterFormData {
  return {
    code: supporter.code ?? "",
    name: supporter.name ?? "",
    description: supporter.description ?? "",
    logo_url: supporter.logo_url ?? "",
    website: supporter.website ?? "",
    provinsi_id: supporter.provinsi_id ?? "",
    is_active: supporter.is_active ?? true,
  };
}

export function formToSupporterPayload(
  form: SystemSupporterFormData,
): SystemSupporterPayload {
  return {
    code: form.code.trim().toUpperCase(),
    name: form.name.trim(),
    description: form.description.trim() || null,
    logo_url: form.logo_url.trim() || null,
    website: form.website.trim() || null,
    provinsi_id: form.provinsi_id.trim() || null,
    is_active: form.is_active,
  };
}