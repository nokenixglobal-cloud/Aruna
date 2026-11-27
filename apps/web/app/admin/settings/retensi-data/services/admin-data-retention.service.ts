import type { AdminDataRetentionKey, AdminDataRetentionResponse } from "../types/admin-data-retention.types";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");

async function readResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(message || `Permintaan gagal (HTTP ${response.status}).`);
  }
  return payload as T;
}

export async function getAdminDataRetention(): Promise<AdminDataRetentionResponse> {
  return readResponse(await fetch(`${API_URL}/admin/settings/data-retention`, {
    credentials: "include",
    cache: "no-store",
  }));
}

export async function updateAdminDataRetention(key: AdminDataRetentionKey, days: number): Promise<void> {
  await readResponse(await fetch(`${API_URL}/admin/settings/data-retention`, {
    method: "PATCH",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ setting_key: key, retention_days: days }),
  }));
}
