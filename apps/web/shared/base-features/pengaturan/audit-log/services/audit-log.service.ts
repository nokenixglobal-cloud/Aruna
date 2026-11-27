//==============================================================================
//apps\web\shared\base-features\pengaturan\audit-log\services\audit-log.service.ts
//==============================================================================
import type { AuditLogFilters, AuditLogMode, AuditLogResult } from "../types/audit-log.types";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");

export async function getAuditLogs(mode: AuditLogMode, filters: AuditLogFilters, contextId?: string): Promise<AuditLogResult> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value != null && String(value).trim()) params.set(key, String(value));
  }
  const endpoint = mode === "SYSTEM" ? "/admin/settings/audit-logs" : "/auth/user/business-security/audit-logs";
  if (mode !== "SYSTEM") {
    params.set("scope", mode.toLowerCase());
    if (contextId) params.set("context_id", contextId);
  }
  const response = await fetch(`${API_URL}${endpoint}?${params}`, { credentials: "include", cache: "no-store" });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(message || `Audit log gagal dimuat (HTTP ${response.status}).`);
  }
  return payload as AuditLogResult;
}
