//==============================================================================
//apps\web\shared\base-features\pengaturan\notification-settings\services\notification-settings.service.ts
//==============================================================================
import type {
  BusinessNotificationSettingsResponse,
  BusinessNotificationSourceKey,
  NotificationSettingsScope,
} from "../types/notification-settings.types";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");

async function readResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(message || `Permintaan gagal (HTTP ${response.status}).`);
  }
  return payload as T;
}

function scopeQuery(scope: NotificationSettingsScope, contextId?: string) {
  const query = new URLSearchParams({ scope });
  if (scope === "tenant" && contextId) query.set("context_id", contextId);
  return query.toString();
}

export async function getBusinessNotificationSettings(
  scope: NotificationSettingsScope,
  contextId?: string,
) {
  const response = await fetch(
    `${API_URL}/notifications/business-settings?${scopeQuery(scope, contextId)}`,
    { credentials: "include", cache: "no-store" },
  );
  return readResponse<BusinessNotificationSettingsResponse>(response);
}

export async function updateBusinessNotificationSetting(input: {
  scope: NotificationSettingsScope;
  contextId?: string;
  sourceKey: BusinessNotificationSourceKey;
  enabled: boolean;
}) {
  const response = await fetch(`${API_URL}/notifications/business-settings`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      scope: input.scope,
      context_id: input.scope === "tenant" ? input.contextId : undefined,
      source_key: input.sourceKey,
      is_enabled: input.enabled,
    }),
  });
  return readResponse<{ success: boolean }>(response);
}
