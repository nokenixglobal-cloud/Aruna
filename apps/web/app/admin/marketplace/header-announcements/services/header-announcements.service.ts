import type { HeaderAnnouncement, HeaderAnnouncementForm } from "../types/header-announcements.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "";
const ENDPOINT = `${API_URL}/system/marketplace/header-announcements`;

async function readResponse<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(body?.message) ? body.message.join(", ") : body?.message;
    throw new Error(message || "Permintaan gagal diproses.");
  }
  return (body?.data ?? body) as T;
}

function toPayload(form: HeaderAnnouncementForm) {
  return {
    message: form.message.trim(),
    is_active: form.is_active,
    sort_order: Number(form.sort_order) || 0,
    starts_at: form.starts_at || null,
    ends_at: form.ends_at || null,
  };
}

export async function getHeaderAnnouncements() {
  const response = await fetch(ENDPOINT, { credentials: "include", cache: "no-store" });
  const result = await readResponse<HeaderAnnouncement[] | { items: HeaderAnnouncement[] }>(response);
  return Array.isArray(result) ? result : result.items ?? [];
}

export async function saveHeaderAnnouncement(id: string | null, form: HeaderAnnouncementForm) {
  const response = await fetch(id ? `${ENDPOINT}/${id}` : ENDPOINT, {
    method: id ? "PUT" : "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(toPayload(form)),
  });
  return readResponse<HeaderAnnouncement>(response);
}

export async function toggleHeaderAnnouncement(id: string, isActive: boolean) {
  const response = await fetch(`${ENDPOINT}/${id}/active`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ is_active: isActive }),
  });
  return readResponse<HeaderAnnouncement>(response);
}

export async function deleteHeaderAnnouncement(id: string) {
  const response = await fetch(`${ENDPOINT}/${id}`, { method: "DELETE", credentials: "include" });
  return readResponse<{ success: boolean }>(response);
}
