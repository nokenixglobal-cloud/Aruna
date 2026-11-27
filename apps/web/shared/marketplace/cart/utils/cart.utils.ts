import type { CartItem, CartLine, CartStore, CartStoreView } from "../types/cart.types";

export const money = (value: number) => `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
export const isAssembled = (item: CartItem) => item.product_type === "assembled" || Boolean(item.assembled_id);

export function groupCartStores(items: CartItem[], stores: Array<Omit<CartStore, "items">> = []): CartStore[] {
  const storesById = new Map<string, CartStore>();
  for (const store of stores) storesById.set(store.cart_id, { ...store, name: store.name || "Toko", href: store.href || "/products", items: [] });
  for (const item of items) {
    const cartId = item.cart_id || `store:${item.unit_uuid || item.tenant_id || "unknown"}`;
    let store = storesById.get(cartId);
    if (!store) {
      const type = item.unit_uuid ? "unit" : "tenant";
      const id = item.unit_uuid || item.tenant_id || "";
      store = { cart_id: cartId, tenant_id: item.tenant_id, unit_uuid: item.unit_uuid, id, type, name: item.store_name || "Toko", href: item.store_href || (id ? `/tenan-unit/${type}/${encodeURIComponent(id)}` : "/products"), items: [] };
      storesById.set(cartId, store);
    }
    const spec = item.assembled_spec ?? {};
    const groupKey = isAssembled(item)
      ? `assembled:${item.assembled_id}:${spec.width ?? 0}:${spec.height ?? 0}:${spec.depth ?? 0}:${spec.unit ?? ""}`
      : `product:${item.product_id ?? item.id}:${item.product_variant_id ?? "base"}`;
    const current = store.items.find((line) => line.groupKey === groupKey);
    if (current) {
      current.ids.push(item.id);
      current.qty += Number(item.qty || 0);
      current.subtotal += Number(item.subtotal || 0);
    } else store.items.push({ ...item, cart_id: cartId, ids: [item.id], groupKey, qty: Number(item.qty || 0), subtotal: Number(item.subtotal || 0) });
  }
  return [...storesById.values()].filter((store) => store.items.length > 0);
}

export function getCartStoreViews(stores: CartStore[], selectedIds: Set<string>): CartStoreView[] {
  return stores.map((store) => {
    const selectedCount = store.items.filter((line) => line.ids.some((id) => selectedIds.has(id))).length;
    return { ...store, selectedCount, allSelected: selectedCount === store.items.length && store.items.length > 0, partiallySelected: selectedCount > 0 && selectedCount < store.items.length };
  });
}

export function calculateCartTotals(stores: CartStore[], selectedIds: Set<string>) {
  const items = stores.flatMap((store) => store.items.filter((item) => item.ids.some((id) => selectedIds.has(id))));
  const subtotal = items.reduce((sum, item) => sum + Number(item.subtotal || 0), 0);
  const quantity = items.reduce((sum, item) => sum + Number(item.qty || 0), 0);
  const hasAssembled = items.some(isAssembled);
  const hasMissingWeight = items.some((item) => !isAssembled(item) && Number(item.product_weight_kg ?? 0) <= 0);
  const actualWeightKg = items.reduce((sum, item) => isAssembled(item) ? sum : sum + Number(item.product_weight_kg ?? 0) * Number(item.qty || 0), 0);
  const billableWeightKg = items.reduce((sum, item) => {
    if (isAssembled(item)) return sum;
    const lineWeight = Number(item.product_weight_kg ?? 0) * Number(item.qty || 0);
    return lineWeight > 0 ? sum + Math.ceil(lineWeight) : sum;
  }, 0);
  return { items, subtotal, quantity, actualWeightKg, billableWeightKg, hasMissingWeight, hasAssembled };
}
