import type { CompanyAddon, CompanyAddonFilter } from "../types/company-addon.types";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");

async function readResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(message || `Permintaan gagal (HTTP ${response.status}).`);
  }
  return payload as T;
}

export async function getCompanyAddons(filter: CompanyAddonFilter): Promise<CompanyAddon[]> {
  const params = new URLSearchParams();
  if (filter.search.trim()) params.set("search", filter.search.trim());
  if (filter.status !== "all") params.set("status", filter.status);
  const payload = await readResponse<{ data?: CompanyAddon[] }>(await fetch(`${API}/admin/company-addons?${params}`, {
    credentials: "include", cache: "no-store",
  }));
  return Array.isArray(payload.data) ? payload.data : [];
}

export async function getCompanyAddon(id: string): Promise<CompanyAddon> {
  const payload = await readResponse<{ data: CompanyAddon }>(await fetch(`${API}/admin/company-addons/${encodeURIComponent(id)}`, {
    credentials: "include", cache: "no-store",
  }));
  return payload.data;
}

export async function setCompanyAddonStatus(id: string, isActive: boolean) {
  const payload = await readResponse<{ data: Pick<CompanyAddon, "id" | "is_active" | "deactivated_at" | "subscription_started_at" | "payment_due_at" | "can_delete_permanently"> }>(await fetch(`${API}/admin/company-addons/${encodeURIComponent(id)}/status`, {
    method: "PATCH", credentials: "include", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ is_active: isActive }),
  }));
  return payload.data;
}

export async function deleteCompanyAddon(id: string) {
  await readResponse(await fetch(`${API}/admin/company-addons/${encodeURIComponent(id)}`, { method: "DELETE", credentials: "include" }));
}
