//=====================================================================
//apps\mobile\src\features\marketplace\checkout\utils\checkout.utils.ts
//=====================================================================
import type { CartItem } from '../../cart/types/cart.types';
import type { CheckoutItem, CheckoutStore } from '../types/checkout.types';

export const formatCheckoutMoney = (value: number) => `Rp ${Number(value || 0).toLocaleString('id-ID')}`;

export function groupCheckoutItems(items: CartItem[]): CheckoutStore[] {
  const stores = new Map<string, CheckoutStore>();
  for (const item of items) {
    const cartId = item.cart_id || `store:${item.unit_uuid || item.tenant_id || 'default'}`;
    let store = stores.get(cartId);
    if (!store) { store = { cart_id: cartId, name: item.store_name || 'Toko', items: [] }; stores.set(cartId, store); }
    const spec = item.assembled_spec ?? {};
    const assembled = item.product_type === 'assembled' || Boolean(item.assembled_id);
    const key = assembled ? `assembled:${item.assembled_id}:${spec.width ?? 0}:${spec.height ?? 0}:${spec.depth ?? 0}:${spec.unit ?? ''}` : `product:${item.product_id ?? item.id}:${item.product_variant_id ?? 'base'}`;
    const line = store.items.find((entry) => entry.groupKey === key);
    if (line) { line.ids.push(item.id); line.qty += Number(item.qty || 0); line.subtotal += Number(item.subtotal || 0); }
    else store.items.push({ ...item, ids: [item.id], groupKey: key });
  }
  return [...stores.values()];
}

export function checkoutSelectedItems(items: CartItem[], ids?: string[]) {
  const selected = ids?.length ? new Set(ids) : null;
  return selected ? items.filter((item) => selected.has(item.id)) : items;
}

export function checkoutSubtotal(stores: CheckoutStore[]) {
  return stores.flatMap((store) => store.items).reduce((total, item: CheckoutItem) => total + Number(item.subtotal || 0), 0);
}
