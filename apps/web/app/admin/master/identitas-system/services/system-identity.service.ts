// ============================================================
// apps/web/app/admin/master/identitas-system/services/system-identity.service.ts
// ============================================================

import {
  SystemCompany,
  SystemIdentityPayload,
} from "../types/system-identity.types";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "";

async function parseResponse(
  response: Response,
) {
  const result = await response
    .json()
    .catch(() => null);

  if (!response.ok) {
    throw new Error(
      result?.message ||
        "Terjadi kesalahan pada server.",
    );
  }

  return result;
}

// ============================================================
// GET
// ============================================================

export async function getSystemIdentity(): Promise<SystemCompany | null> {
  const response = await fetch(
    `${API_URL}/system/company`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    },
  );

  const result = await parseResponse(response);

  return result?.data ?? result ?? null;
}

// ============================================================
// UPDATE
// ============================================================

export async function updateSystemIdentity(
  payload: SystemIdentityPayload,
): Promise<SystemCompany | null> {
  const response = await fetch(
    `${API_URL}/system/company`,
    {
      method: "PUT",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );

  const result = await parseResponse(response);

  return result?.data ?? result ?? null;
}