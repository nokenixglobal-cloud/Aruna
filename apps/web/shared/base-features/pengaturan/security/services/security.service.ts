//==============================================================================
//apps\web\shared\base-features\pengaturan\security\services\security.service.ts
//==============================================================================
import type { BusinessSecurityOverview, BusinessSecurityScope } from "../types/security.types";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");

async function readResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(message || `Permintaan gagal (HTTP ${response.status}).`);
  }
  return payload as T;
}

export async function getBusinessSecurityOverview(
  scope: BusinessSecurityScope,
  contextId: string | undefined,
  sessionsPage: number,
  loginPage: number,
) {
  const params = new URLSearchParams({ scope, sessions_page: String(sessionsPage), login_page: String(loginPage) });
  if (contextId) params.set("context_id", contextId);
  return readResponse<BusinessSecurityOverview>(await fetch(`${API_URL}/auth/user/business-security/overview?${params}`, {
    credentials: "include", cache: "no-store",
  }));
}

export async function revokeBusinessSession(scope: BusinessSecurityScope, contextId: string | undefined, sessionId: string) {
  await readResponse(await fetch(`${API_URL}/auth/user/business-security/sessions/revoke`, {
    method: "PATCH", credentials: "include", cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ scope, context_id: contextId, session_id: sessionId }),
  }));
}
