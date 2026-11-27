// ============================================================
// apps/web/app/admin/marketplace/supporters/services/supporters.service.ts
// ============================================================

import type {
  SystemSupporter,
  SystemSupporterFormData,
} from "../types/supporters.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

const ENDPOINT = `${API_URL}/system/supporters`;
const PROVINCES_ENDPOINT = `${API_URL}/wilayah/provinsi`;

export interface SupporterProvinceOption {
  value: string;
  label: string;
}

// ============================================================
// RESPONSE HANDLER
// ============================================================

async function parseResponse<T>(response: Response): Promise<T> {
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
// GET SUPPORTERS
// ============================================================

export async function getSystemSupporters(): Promise<SystemSupporter[]> {
  const response = await fetch(ENDPOINT, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  const result = await parseResponse<
    SystemSupporter[] | { items: SystemSupporter[] }
  >(response);

  return Array.isArray(result) ? result : result.items ?? [];
}

export async function getSupporterProvinceOptions(): Promise<SupporterProvinceOption[]> {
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
// CREATE SUPPORTER
// ============================================================

export async function createSystemSupporter(
  payload: SystemSupporterFormData,
): Promise<SystemSupporter> {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...payload,
      provinsi_id: payload.provinsi_id || null,
    }),
  });

  return parseResponse<SystemSupporter>(response);
}

// ============================================================
// UPDATE SUPPORTER
// ============================================================

export async function updateSystemSupporter(
  id: string,
  payload: SystemSupporterFormData,
): Promise<SystemSupporter> {
  const response = await fetch(`${ENDPOINT}/${id}`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...payload,
      provinsi_id: payload.provinsi_id || null,
    }),
  });

  return parseResponse<SystemSupporter>(response);
}

// ============================================================
// TOGGLE SUPPORTER STATUS
// ============================================================

export async function toggleSystemSupporter(
  id: string,
  is_active: boolean,
): Promise<SystemSupporter> {
  const response = await fetch(`${ENDPOINT}/${id}`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ is_active }),
  });

  return parseResponse<SystemSupporter>(response);
}

// ============================================================
// UPLOAD SUPPORTER LOGO
// ============================================================

export interface UploadSupporterLogoResponse {
  success: boolean;
  supporterId: string;
  filename: string;
  url: string;
  thumbnail: string;
}

export async function uploadSupporterLogo(
  supporterId: string,
  file: File,
): Promise<UploadSupporterLogoResponse> {
  if (!supporterId.trim()) {
    throw new Error("ID supporter wajib diisi untuk upload logo.");
  }

  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${API_URL}/upload/supporter/${encodeURIComponent(supporterId)}`,
    {
      method: "POST",
      credentials: "include",
      body: formData,
    },
  );

  return parseResponse<UploadSupporterLogoResponse>(response);
}

// ============================================================
// DELETE SUPPORTER
// ============================================================

export async function deleteSystemSupporter(
  id: string,
): Promise<void> {
  const response = await fetch(`${ENDPOINT}/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  await parseResponse<unknown>(response);
}
