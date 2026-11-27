//===================================================================
//apps\web\app\admin\tenants-seller\services\tenant-seller.service.ts
//===================================================================
import type { BusinessFieldOption, SelectOption, TenantSeller, TenantSellerFilter } from "../types/tenant-seller.types";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");

async function readResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(message || `Permintaan gagal (HTTP ${response.status}).`);
  }
  return payload as T;
}

export async function getTenantSellers(filter: TenantSellerFilter): Promise<TenantSeller[]> {
  const params = new URLSearchParams();
  if (filter.search.trim()) params.set("search", filter.search.trim());
  if (filter.status !== "all") params.set("status", filter.status);
  if (filter.bidangUsaha !== "all") params.set("sector_id", filter.bidangUsaha);
  if (filter.kabupatenId) params.set("kabupaten_id", filter.kabupatenId);

  const payload = await readResponse<{ data?: TenantSeller[] }>(await fetch(`${API}/admin/tenant-sellers?${params}`, {
    credentials: "include",
    cache: "no-store",
  }));
  return Array.isArray(payload.data) ? payload.data : [];
}

export async function getTenantSeller(id: string): Promise<TenantSeller> {
  const payload = await readResponse<{ data: TenantSeller }>(await fetch(`${API}/admin/tenant-sellers/${encodeURIComponent(id)}`, {
    credentials: "include",
    cache: "no-store",
  }));
  return payload.data;
}

export async function getBusinessFields(): Promise<BusinessFieldOption[]> {
  const payload = await readResponse<BusinessFieldOption[] | { data?: BusinessFieldOption[] }>(await fetch(`${API}/master/public/business-fields`, {
    credentials: "include",
    cache: "no-store",
  }));
  const rows = Array.isArray(payload) ? payload : payload.data;
  return Array.isArray(rows) ? rows : [];
}

export async function getKabupatenOptions(): Promise<SelectOption[]> {
  const payload = await readResponse<SelectOption[] | { data?: SelectOption[] }>(await fetch(`${API}/admin/tenant-sellers/regions/kabupaten`, {
    credentials: "include",
    cache: "no-store",
  }));
  const rows = Array.isArray(payload) ? payload : payload.data;
  return Array.isArray(rows) ? rows : [];
}

export async function setTenantSellerStatus(id: string, isActive: boolean): Promise<{ is_active: boolean | number; deactivated_at: string | null; can_delete_permanently: boolean }> {
  const payload = await readResponse<{ data: { is_active: boolean | number; deactivated_at: string | null; can_delete_permanently: boolean } }>(await fetch(`${API}/admin/tenant-sellers/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ is_active: isActive }),
  }));
  return payload.data;
}

export async function deleteTenantSellerPermanently(id: string): Promise<void> {
  await readResponse(await fetch(`${API}/admin/tenant-sellers/${encodeURIComponent(id)}`, {
    method: "DELETE",
    credentials: "include",
  }));
}
