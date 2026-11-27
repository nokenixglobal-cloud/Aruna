//======================================================================
//apps\web\shared\unit-features\pesanan-marketplace\services\marketplace-orders.service.ts
//======================================================================

import type { OrderMode } from "@/shared/unit-features/pesanan/types/Orders.types";

export async function getMarketplaceOrders(fetchUrl: string, mode: OrderMode, entityId: string): Promise<unknown> {
  const url = new URL(fetchUrl, window.location.origin);
  url.searchParams.set("source", "marketplace");
  url.searchParams.set(mode === "TENANT" ? "tenant_id" : "unit_uuid", entityId);
  const response = await fetch(`${url.pathname}${url.search}`, {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) {
    const body = await response.text();
    let message = body || `Gagal memuat pesanan (${response.status})`;
    try {
      const parsed = JSON.parse(body) as { message?: string | string[] };
      if (Array.isArray(parsed.message)) message = parsed.message.join(", ");
      else if (parsed.message) message = parsed.message;
    } catch { /* response tidak berupa JSON */ }
    throw new Error(message);
  }
  return response.json();
}