import type { MarketplaceHeroBanner, MarketplaceHeroBannerForm } from "../types/hero-banners.types";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");
const ENDPOINT = `${API_URL}/system/marketplace/hero-banners`;

async function readResponse<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(body?.message) ? body.message.join(", ") : body?.message;
    throw new Error(message || "Permintaan gagal diproses.");
  }
  return (body?.data ?? body) as T;
}

export async function getMarketplaceHeroBanners(): Promise<MarketplaceHeroBanner[]> {
  const response = await fetch(ENDPOINT, { credentials: "include", cache: "no-store" });
  const result = await readResponse<MarketplaceHeroBanner[] | { items: MarketplaceHeroBanner[] }>(response);
  return Array.isArray(result) ? result : result.items ?? [];
}

export async function uploadMarketplaceHeroBanner(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch(`${ENDPOINT}/upload`, { method: "POST", credentials: "include", body: formData });
  const result = await readResponse<{ url: string }>(response);
  if (!result?.url) throw new Error("Server tidak mengembalikan alamat gambar.");
  return result.url;
}

function toPayload(form: MarketplaceHeroBannerForm) {
  return {
    title: form.title.trim() || null,
    subtitle: form.subtitle.trim() || null,
    image_url: form.image_url.trim(),
    image_alt: form.image_alt.trim() || null,
    button_text: form.button_text.trim() || null,
    button_url: form.button_url.trim() || null,
    is_active: form.is_active,
    sort_order: Number(form.sort_order) || 0,
    starts_at: form.starts_at || null,
    ends_at: form.ends_at || null,
  };
}

export async function saveMarketplaceHeroBanner(id: string | null, form: MarketplaceHeroBannerForm) {
  const response = await fetch(id ? `${ENDPOINT}/${id}` : ENDPOINT, {
    method: id ? "PUT" : "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(toPayload(form)),
  });
  return readResponse<MarketplaceHeroBanner>(response);
}

export async function toggleMarketplaceHeroBanner(id: string, isActive: boolean) {
  const response = await fetch(`${ENDPOINT}/${id}/active`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ is_active: isActive }),
  });
  return readResponse<MarketplaceHeroBanner>(response);
}

export async function deleteMarketplaceHeroBanner(id: string) {
  const response = await fetch(`${ENDPOINT}/${id}`, { method: "DELETE", credentials: "include" });
  return readResponse<{ success: boolean }>(response);
}
