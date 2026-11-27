import type { CreateSystemAdminPayload, SystemAdmin } from "../types/admin.types";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    credentials: "include",
    cache: "no-store",
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.message || `Permintaan gagal (${response.status}).`);
  return body as T;
}

export async function listSystemAdmins(): Promise<SystemAdmin[]> {
  const body = await request<any>("/admin/admins");
  return Array.isArray(body) ? body : Array.isArray(body?.data) ? body.data : [];
}

export function createSystemAdmin(payload: CreateSystemAdminPayload) {
  return request("/admin/admins/add", { method: "POST", body: JSON.stringify(payload) });
}

export function deleteSystemAdmin(id: string) {
  return request(`/admin/admins/${id}`, { method: "DELETE" });
}

export function resetSystemAdminPassword(id: string) {
  return request<{ message?: string; emailSent?: boolean; developmentLink?: string; deliveryError?: string }>(`/admin/admins/reset-password/${id}`, { method: "POST" });
}
