import type {
  AdminNotificationSettingsResponse,
  AdminNotificationSourceKey,
} from "../types/admin-notification-settings.types";
import type { AdminNotificationSoundType } from "../../../components/admin-notification-sound";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");

async function readResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(message || `Permintaan gagal (HTTP ${response.status}).`);
  }
  return payload as T;
}

export async function getAdminNotificationSettings(): Promise<AdminNotificationSettingsResponse> {
  const response = await fetch(`${API_URL}/admin/notifications/sources`, {
    credentials: "include",
    cache: "no-store",
  });
  return readResponse<AdminNotificationSettingsResponse>(response);
}

export async function setAdminNotificationSource(
  sourceKey: AdminNotificationSourceKey,
  enabled: boolean,
): Promise<void> {
  const response = await fetch(`${API_URL}/admin/notifications/sources/update`, {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ source_key: sourceKey, is_enabled: enabled }),
  });
  await readResponse(response);
}

export async function setAdminNotificationSoundPreference(
  enabled: boolean,
  type: AdminNotificationSoundType,
): Promise<void> {
  const response = await fetch(`${API_URL}/admin/notifications/preferences/update`, {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sound_enabled: enabled, sound_type: type }),
  });
  await readResponse(response);
}
