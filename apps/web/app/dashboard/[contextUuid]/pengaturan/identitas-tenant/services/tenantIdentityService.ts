//========================================================================================
// apps\web\app\dashboard\[contextUuid]\pengaturan\identitas-tenant\services\tenantIdentityService.ts
//========================================================================================

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

async function readResponse<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = Array.isArray(body?.message) ? body.message.join(", ") : body?.message;
    throw new Error(message || `Permintaan gagal (${response.status}).`);
  }
  return body as T;
}

export async function getTenantIdentity(tenantId: string) {
  const response = await fetch(`${API}/tenant/${tenantId}`, { credentials: "include", cache: "no-store" });
  const result: any = await readResponse(response);
  return result.data ?? result;
}

export async function updateTenantIdentity(tenantId: string, payload: Record<string, unknown>) {
  const response = await fetch(`${API}/tenant/${tenantId}`, {
    method: "PUT", credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return readResponse(response);
}

export async function uploadTenantLogo(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch(`${API}/upload/tenants-logo`, { method: "POST", credentials: "include", body: formData });
  const result: any = await readResponse(response);
  let url = result.url || result.data?.url;
  if (!url) throw new Error("URL logo tidak ditemukan dari hasil upload.");
  if (!/^https?:\/\//i.test(url)) {
    const baseUrl = API.replace(/\/api\/?$/, "");
    url = `${baseUrl}${url.startsWith("/") ? "" : "/"}${url}`;
  }
  return url as string;
}