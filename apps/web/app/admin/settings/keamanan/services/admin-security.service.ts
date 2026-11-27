import type { AdminSecurityOverview } from "../types/admin-security.types";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");

async function readResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(message || `Permintaan gagal (HTTP ${response.status}).`);
  }
  return payload as T;
}

export async function getAdminSecurityOverview(
  sessionsPage: number,
  loginPage: number,
): Promise<AdminSecurityOverview> {
  const params = new URLSearchParams({
    sessions_page: String(sessionsPage),
    login_page: String(loginPage),
  });
  return readResponse<AdminSecurityOverview>(await fetch(`${API_URL}/admin/settings/security/overview?${params}`, {
    credentials: "include",
    cache: "no-store",
  }));
}

export async function revokeAdminSession(sessionId: string): Promise<void> {
  await readResponse(await fetch(`${API_URL}/admin/settings/security/sessions/revoke`, {
    method: "PATCH",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id: sessionId }),
  }));
}
