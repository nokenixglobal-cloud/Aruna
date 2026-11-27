//================================================================
//apps\web\app\admin\dashboard\services\admin-dashboard.service.ts
//================================================================
import type { AdminDashboardOverview, DashboardFilters, DashboardRegionOption } from "../types/admin-dashboard.types";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");

async function readPayload<T>(response: Response, fallback: string): Promise<T> {
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(message || `${fallback} (HTTP ${response.status}).`);
  }
  return payload as T;
}

export async function getAdminDashboardOverview(filters: DashboardFilters): Promise<AdminDashboardOverview> {
  const params = new URLSearchParams();
  if (filters.provinsiId) params.set("provinsi_id", filters.provinsiId);
  if (filters.kabupatenId) params.set("kabupaten_id", filters.kabupatenId);
  const query = params.toString();
  const response = await fetch(`${API}/admin/dashboard/overview${query ? `?${query}` : ""}`, {
    credentials: "include",
    cache: "no-store",
  });
  return readPayload<AdminDashboardOverview>(response, "Ringkasan dashboard gagal dimuat");
}

export async function getDashboardProvinces(): Promise<DashboardRegionOption[]> {
  const response = await fetch(`${API}/wilayah/provinsi`, { credentials: "include", cache: "no-store" });
  const payload = await readPayload<any>(response, "Daftar provinsi gagal dimuat");
  return (Array.isArray(payload) ? payload : []).map((item: any) => ({ id: String(item.id), name: String(item.name) }));
}

export async function getDashboardKabupaten(provinsiId: string): Promise<DashboardRegionOption[]> {
  if (!provinsiId) return [];
  const response = await fetch(`${API}/wilayah/kabupaten?provinsi_id=${encodeURIComponent(provinsiId)}`, { credentials: "include", cache: "no-store" });
  const payload = await readPayload<any>(response, "Daftar kabupaten/kota gagal dimuat");
  return (Array.isArray(payload) ? payload : []).map((item: any) => ({ id: String(item.id), name: String(item.name) }));
}
