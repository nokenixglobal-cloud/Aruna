//=============================================================
//apps\mobile\src\features\marketplace\cart\utils\cart.utils.ts
//=============================================================
import type { CartItem, CartLine, CartResponse, CartStore } from '../types/cart.types';

export const formatMarketplaceMoney = (value: number) => `Rp ${Number(value || 0).toLocaleString('id-ID')}`;
export const isAssembledCartItem = (item: CartItem) => item.product_type === 'assembled' || Boolean(item.assembled_id);

export function groupCartItems(response: CartResponse): CartStore[] {
  const stores = new Map<string, CartStore>();
  for (const store of response.stores ?? []) stores.set(store.cart_id, { ...store, name: store.name || 'Toko', href: store.href || '/products', items: [] });
  for (const item of response.items ?? []) {
    const cartId = item.cart_id || `store:${item.unit_uuid || item.tenant_id || 'unknown'}`;
    let store = stores.get(cartId);
    if (!store) {
      const type = item.unit_uuid ? 'unit' : 'tenant';
      const ownerId = item.unit_uuid || item.tenant_id || '';
      store = { cart_id: cartId, tenant_id: item.tenant_id, unit_uuid: item.unit_uuid, name: item.store_name || 'Toko', href: item.store_href || (ownerId ? `/tenan-unit/${type}/${encodeURIComponent(ownerId)}` : '/products'), items: [] };
      stores.set(cartId, store);
    }
    const spec = item.assembled_spec ?? {};
    const groupKey = isAssembledCartItem(item) ? `assembled:${item.assembled_id}:${spec.width ?? 0}:${spec.height ?? 0}:${spec.depth ?? 0}:${spec.unit ?? ''}` : `product:${item.product_id ?? item.id}:${item.product_variant_id ?? 'base'}`;
    const line = store.items.find((value) => value.groupKey === groupKey);
    if (line) { line.ids.push(item.id); line.qty += Number(item.qty || 0); line.subtotal += Number(item.subtotal || 0); }
    else store.items.push({ ...item, cart_id: cartId, ids: [item.id], groupKey, qty: Number(item.qty || 0), subtotal: Number(item.subtotal || 0) });
  }
  return [...stores.values()].filter((store) => store.items.length > 0);
}

export function sumSelectedCart(stores: CartStore[], selectedIds: Set<string>) {
  const lines: CartLine[] = stores.flatMap((store) => store.items.filter((line) => line.ids.some((id) => selectedIds.has(id))));
  return { lines, quantity: lines.reduce((sum, line) => sum + line.qty, 0), subtotal: lines.reduce((sum, line) => sum + Number(line.subtotal || 0), 0) };
}
