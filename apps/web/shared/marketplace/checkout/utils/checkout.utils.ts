//============================================================
//apps\web\shared\marketplace\checkout\utils\checkout.utils.ts
//============================================================

import type { CheckoutCartItem, CheckoutLine, CheckoutStore } from "../types/checkout.types";

export const CHECKOUT_SELECTION_KEY = "buyer_checkout_selection";
export const CHECKOUT_API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
export const money = (value: number) => `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
export const isAssembledCartLine = (item: CheckoutCartItem) => item.product_type === "assembled" || Boolean(item.assembled_id);

export function groupCheckoutItems(items: CheckoutCartItem[]): CheckoutLine[] {
  const groups = new Map<string, CheckoutLine>();
  for (const item of items) {
    const spec = item.assembled_spec ?? {};
    const identity = isAssembledCartLine(item)
      ? `assembled:${item.assembled_id}:${Number(spec.width ?? 0)}:${Number(spec.height ?? 0)}:${Number(spec.depth ?? 0)}:${spec.unit ?? ""}`
      : `product:${item.product_id ?? item.id}:${item.product_variant_id ?? "base"}`;
    const groupKey = `${item.cart_id ?? "store"}:${identity}`;
    const existing = groups.get(groupKey);
    if (existing) {
      existing.ids.push(item.id);
      existing.qty += Number(item.qty);
      existing.subtotal += Number(item.subtotal || 0);
    } else groups.set(groupKey, { ...item, ids: [item.id], groupKey });
  }
  return [...groups.values()];
}

export function groupCheckoutStores(items: CheckoutLine[]): CheckoutStore[] {
  const stores = new Map<string, CheckoutStore>();
  for (const item of items) {
    const cartId = item.cart_id || `store:${item.unit_uuid || item.tenant_id || "default"}`;
    let store = stores.get(cartId);
    if (!store) {
      const ownerType = item.unit_uuid ? "unit" : "tenant";
      const ownerId = item.unit_uuid || item.tenant_id || "";
      store = {
        cart_id: cartId,
        name: item.store_name || "Toko",
        href: item.store_href || (ownerId ? `/tenan-unit/${ownerType}/${encodeURIComponent(ownerId)}` : "/products"),
        items: [],
      };
      stores.set(cartId, store);
    }
    store.items.push(item);
  }
  return [...stores.values()];
}

export function getCheckoutWeight(items: CheckoutLine[]) {
  const shippableItems = items.filter((item) => !isAssembledCartLine(item));
  const actualKg = shippableItems.reduce((sum, item) => sum + Number(item.product_weight_kg ?? 0) * Number(item.qty ?? 0), 0);
  const billableKg = shippableItems.reduce((sum, item) => {
    const lineWeight = Number(item.product_weight_kg ?? 0) * Number(item.qty ?? 0);
    return lineWeight > 0 ? sum + Math.ceil(lineWeight) : sum;
  }, 0);
  return {
    actualKg,
    billableKg,
    hasMissingWeight: shippableItems.some((item) => Number(item.product_weight_kg ?? 0) <= 0),
    hasAssembled: items.some(isAssembledCartLine),
  };
}

export async function readJsonResponse<T>(response: Response, fallback: T): Promise<T> {
  const body = await response.text();
  if (!body.trim()) return fallback;
  try { return JSON.parse(body) as T; } catch { return fallback; }
}
