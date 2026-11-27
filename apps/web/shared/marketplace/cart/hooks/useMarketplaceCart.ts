"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { CartStore, CustomerOrder } from "../types/cart.types";
import { fetchCart, fetchCustomerOrders, removeCartItems, updateCartItem } from "../services/cartService";
import { calculateCartTotals, getCartStoreViews, groupCartStores } from "../utils/cart.utils";

export function useMarketplaceCart() {
  const router = useRouter();
  const initializedSelection = useRef(false);
  const knownItemIds = useRef<Set<string>>(new Set());
  const [stores, setStores] = useState<CartStore[]>([]);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const refresh = useCallback(async (showLoading = false) => {
    if (showLoading) setLoading(true);
    setError("");
    try {
      const [cart, customerOrders] = await Promise.all([fetchCart(), fetchCustomerOrders()]);
      const nextStores = groupCartStores(cart.items ?? [], cart.stores ?? []);
      const validIds = new Set(nextStores.flatMap((store) => store.items.flatMap((item) => item.ids)));
      setStores(nextStores);
      setOrders(customerOrders);
      if (!initializedSelection.current) {
        initializedSelection.current = true;
        knownItemIds.current = validIds;
        setSelectedIds(validIds);
      } else {
        const newlyAddedIds = [...validIds].filter((id) => !knownItemIds.current.has(id));
        knownItemIds.current = validIds;
        setSelectedIds((current) => new Set([
          ...[...current].filter((id) => validIds.has(id)),
          ...newlyAddedIds,
        ]));
      }
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Keranjang gagal dimuat.";
      if ((cause as Error & { status?: number })?.status === 401 || (cause as Error & { status?: number })?.status === 403) {
        router.replace(`/login?next=${encodeURIComponent("/buyer/cart")}`);
        return;
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => { void refresh(true); }, [refresh]);

  useEffect(() => {
    const handleCartUpdated = (event: Event) => {
      const source = (event as CustomEvent<{ source?: string }>).detail?.source;
      if (source !== "marketplace-cart") void refresh();
    };
    const handleFocus = () => void refresh();
    window.addEventListener("cart:updated", handleCartUpdated);
    window.addEventListener("focus", handleFocus);
    return () => {
      window.removeEventListener("cart:updated", handleCartUpdated);
      window.removeEventListener("focus", handleFocus);
    };
  }, [refresh]);

  const toggleItem = useCallback((ids: string[], checked: boolean) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      ids.forEach((id) => checked ? next.add(id) : next.delete(id));
      return next;
    });
  }, []);

  const toggleStore = useCallback((store: CartStore, checked: boolean) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      store.items.flatMap((line) => line.ids).forEach((id) => checked ? next.add(id) : next.delete(id));
      return next;
    });
  }, []);

  const updateLine = useCallback(async (ids: string[], groupKey: string, qty: number) => {
    setBusyKey(groupKey);
    setError("");
    try {
      if (qty < 1) {
        await removeCartItems(ids);
        setSelectedIds((current) => new Set([...current].filter((id) => !ids.includes(id))));
      } else {
        const [primaryId, ...duplicateIds] = ids;
        await updateCartItem(primaryId, qty);
        if (duplicateIds.length) await removeCartItems(duplicateIds);
      }
      await refresh();
      window.dispatchEvent(new CustomEvent("cart:updated", { detail: { source: "marketplace-cart" } }));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Keranjang gagal diperbarui.");
    } finally {
      setBusyKey(null);
    }
  }, [refresh]);

  const storeViews = useMemo(() => getCartStoreViews(stores, selectedIds), [stores, selectedIds]);
  const totals = useMemo(() => calculateCartTotals(stores, selectedIds), [stores, selectedIds]);

  return { stores: storeViews, orders, selectedIds, totals, loading, error, busyKey, setError, toggleItem, toggleStore, updateLine, refresh };
}
