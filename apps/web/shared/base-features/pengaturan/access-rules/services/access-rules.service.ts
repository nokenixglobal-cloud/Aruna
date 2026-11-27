import type { AccessRulesMode, AccessRulesPayload, AccessRulesPolicy } from "../types/access-rules.types";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");

async function readResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(message || `Permintaan aturan akses gagal (HTTP ${response.status}).`);
  }
  return payload as T;
}

function endpoint(mode: AccessRulesMode, contextId?: string) {
  const params = new URLSearchParams();
  if (mode !== "SYSTEM") {
    params.set("scope", mode.toLowerCase());
    if (contextId) params.set("context_id", contextId);
  }
  const path = mode === "SYSTEM" ? "/admin/settings/access-rules" : "/auth/user/business-security/access-rules";
  const query = params.toString();
  return `${API_URL}${path}${query ? `?${query}` : ""}`;
}

export function getAccessRules(mode: AccessRulesMode, contextId?: string) {
  return fetch(endpoint(mode, contextId), { credentials: "include", cache: "no-store" })
    .then((response) => readResponse<AccessRulesPayload>(response));
}

export function saveAccessRules(mode: AccessRulesMode, contextId: string | undefined, rules: AccessRulesPolicy) {
  return fetch(endpoint(mode, contextId), {
    method: "PUT",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rules }),
  }).then((response) => readResponse<{ success: boolean; rules: AccessRulesPolicy }>(response));
}
