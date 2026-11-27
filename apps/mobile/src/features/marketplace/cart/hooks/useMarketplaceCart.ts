//=====================================================================
//apps\mobile\src\features\marketplace\cart\hooks\useMarketplaceCart.ts
//=====================================================================
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/auth-context';
import { fetchCart, fetchCustomerOrders, removeCartItem, updateCartItem } from '../services/cart.service';
import { groupCartItems, sumSelectedCart } from '../utils/cart.utils';
import type { CartStore, CustomerOrder } from '../types/cart.types';

export function useMarketplaceCart() {
  const { token } = useAuth();
  const [stores, setStores] = useState<CartStore[]>([]);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState('');
  const initializedSelection = useRef(false);
  const knownItemIds = useRef<Set<string>>(new Set());
  const refresh = useCallback(async () => {
    if (!token) { router.replace('/login'); return; }
    setLoading(true); setError('');
    try {
      const [cart, nextOrders] = await Promise.all([fetchCart(token), fetchCustomerOrders(token)]);
      const nextStores = groupCartItems(cart);
      const valid = new Set(nextStores.flatMap((store) => store.items.flatMap((line) => line.ids)));
      setStores(nextStores); setOrders(nextOrders);
      if (!initializedSelection.current) {
        initializedSelection.current = true;
        knownItemIds.current = valid;
        setSelectedIds(valid);
      } else {
        const added = [...valid].filter((id) => !knownItemIds.current.has(id));
        knownItemIds.current = valid;
        setSelectedIds((current) => new Set([...([...current].filter((id) => valid.has(id))), ...added]));
      }
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Keranjang gagal dimuat.'); }
    finally { setLoading(false); }
  }, [token]);
  useEffect(() => { void refresh(); }, [refresh]);
  const totals = useMemo(() => sumSelectedCart(stores, selectedIds), [stores, selectedIds]);
  const toggleItem = useCallback((ids: string[]) => setSelectedIds((current) => { const next = new Set(current); const checked = !ids.every((id) => next.has(id)); ids.forEach((id) => checked ? next.add(id) : next.delete(id)); return next; }), []);
  const toggleStore = useCallback((store: CartStore) => toggleItem(store.items.flatMap((line) => line.ids)), [toggleItem]);
  const updateLine = useCallback(async (ids: string[], groupKey: string, qty: number) => {
    if (!token) return;
    setBusyKey(groupKey); setError('');
    try {
      if (qty < 1) { await Promise.all(ids.map((id) => removeCartItem(token, id))); setSelectedIds((current) => new Set([...current].filter((id) => !ids.includes(id)))); }
      else { await updateCartItem(token, ids[0], qty); if (ids.length > 1) await Promise.all(ids.slice(1).map((id) => removeCartItem(token, id))); }
      await refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Keranjang gagal diperbarui.'); }
    finally { setBusyKey(null); }
  }, [refresh, token]);
  const goCheckout = useCallback(() => {
    if (!selectedIds.size) { setError('Pilih minimal satu produk untuk checkout.'); return; }
    router.push({ pathname: '/(buyer)/checkout', params: { itemIds: [...selectedIds].join(',') } } as any);
  }, [selectedIds]);
  return { stores, orders, selectedIds, totals, loading, busyKey, error, refresh, toggleItem, toggleStore, updateLine, goCheckout };
}
