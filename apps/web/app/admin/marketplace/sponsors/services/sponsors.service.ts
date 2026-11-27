// ============================================================
// apps/web/app/admin/marketplace/sponsors/services/sponsors.service.ts
// ============================================================

import type {
  SystemSponsor,
  SystemSponsorFormData,
} from "../types/sponsors.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

const ENDPOINT = `${API_URL}/system/sponsors`;
const PROVINCES_ENDPOINT = `${API_URL}/wilayah/provinsi`;
const UPLOAD_ENDPOINT = `${API_URL}/upload`;

// ============================================================
// TYPES
// ============================================================

export interface SponsorLogoUploadResult {
  success: boolean;
  sponsorId: string | number;
  filename: string;
  url: string;
  thumbnail: string;
}

export interface SponsorProvinceOption {
  value: string;
  label: string;
}

// ============================================================
// RESPONSE HANDLER
// ============================================================

async function parseResponse<T>(
  response: Response,
): Promise<T> {
  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const message = Array.isArray(result?.message)
      ? result.message.join(", ")
      : result?.message;

    throw new Error(
      message || "Terjadi kesalahan pada server.",
    );
  }

  return (result?.data ?? result) as T;
}

// ============================================================
// NORMALIZE PAYLOAD
// ============================================================

function normalizePayload(
  payload: SystemSponsorFormData,
) {
  const provinceId =
    typeof payload.provinsi_id === "string"
      ? payload.provinsi_id.trim()
      : "";

  return {
    ...payload,
    code: payload.code.trim().toUpperCase(),
    name: payload.name.trim(),
    description: payload.description.trim(),
    logo_url: payload.logo_url.trim(),
    website: payload.website.trim(),
    // null berarti sponsor nasional.
    provinsi_id: provinceId || null,
  };
}

// ============================================================
// GET SPONSORS
// ============================================================

export async function getSystemSponsors(): Promise<SystemSponsor[]> {
  const response = await fetch(ENDPOINT, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  const result = await parseResponse<
    SystemSponsor[] | { items: SystemSponsor[] }
  >(response);

  return Array.isArray(result) ? result : result.items ?? [];
}

export async function getSponsorProvinceOptions(): Promise<SponsorProvinceOption[]> {
  const response = await fetch(PROVINCES_ENDPOINT, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  const result = await parseResponse<unknown>(response);
  const payload = result as {
    data?: unknown;
    items?: unknown;
  } | null;
  const rows = Array.isArray(result)
    ? result
    : Array.isArray(payload?.items)
      ? payload.items
      : Array.isArray(payload?.data)
        ? payload.data
        : payload?.data && typeof payload.data === "object"
          ? (payload.data as { items?: unknown }).items
          : [];

  if (!Array.isArray(rows)) return [];

  return rows
    .filter(
      (row): row is { id: string | number; name: string } =>
        Boolean(row) &&
        typeof row === "object" &&
        "id" in row &&
        "name" in row &&
        (typeof row.id === "string" || typeof row.id === "number") &&
        typeof row.name === "string",
    )
    .map((row) => ({
      value: String(row.id),
      label: row.name,
    }));
}

// ============================================================
// CREATE SPONSOR
// ============================================================

export async function createSystemSponsor(
  payload: SystemSponsorFormData,
): Promise<SystemSponsor> {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(normalizePayload(payload)),
  });

  return parseResponse<SystemSponsor>(response);
}

// ============================================================
// UPDATE SPONSOR
// ============================================================

export async function updateSystemSponsor(
  id: string,
  payload: SystemSponsorFormData,
): Promise<SystemSponsor> {
  const response = await fetch(`${ENDPOINT}/${id}`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(normalizePayload(payload)),
  });

  return parseResponse<SystemSponsor>(response);
}

// ============================================================
// TOGGLE SPONSOR STATUS
// ============================================================

export async function toggleSystemSponsor(
  id: string,
  is_active: boolean,
): Promise<SystemSponsor> {
  const response = await fetch(`${ENDPOINT}/${id}`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ is_active }),
  });

  return parseResponse<SystemSponsor>(response);
}

// ============================================================
// UPLOAD SPONSOR LOGO
// ============================================================

export async function uploadSponsorLogo(
  sponsorId: string | number,
  file: File,
): Promise<SponsorLogoUploadResult> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${UPLOAD_ENDPOINT}/sponsor/${encodeURIComponent(String(sponsorId))}`,
    {
      method: "POST",
      credentials: "include",
      body: formData,
    },
  );

  return parseResponse<SponsorLogoUploadResult>(response);
}

// ============================================================
// DELETE SPONSOR
// ============================================================

export async function deleteSystemSponsor(
  id: string,
): Promise<void> {
  const response = await fetch(`${ENDPOINT}/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  await parseResponse<unknown>(response);
}
