
//======================================================================
//apps\web\shared\unit-features\pesanan-marketplace\hooks\MarketplaceOrders.hooks.ts
//======================================================================

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { OrderMode } from "@/shared/unit-features/pesanan/types/Orders.types";
import { getMarketplaceOrders } from "../services/marketplace-orders.service";
import { filterMarketplaceOrders, filterMarketplaceOrdersByPeriod, getMarketplaceOrderStage, mapOrders } from "../utils/marketplace-orders.utils";
import type { MarketplaceOrder, MarketplaceOrderFilter, MarketplaceOrderSummary } from "../types/MarketplaceOrders.types";

export function useMarketplaceOrders(mode: OrderMode, entityId: string, fetchUrl: string) {
  const [orders, setOrders] = useState<MarketplaceOrder[]>([]);
  const [filter, setFilter] = useState<MarketplaceOrderFilter>({
    search: "",
    stage: "",
    period: "THIS_MONTH",
    dateFrom: "",
    dateTo: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!entityId || !fetchUrl) {
      setOrders([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setOrders(mapOrders(await getMarketplaceOrders(fetchUrl, mode, entityId)));
    } catch (cause) {
      setOrders([]);
      setError(cause instanceof Error ? cause.message : "Gagal memuat pesanan marketplace.");
    } finally {
      setLoading(false);
    }
  }, [entityId, fetchUrl, mode]);

  useEffect(() => { void reload(); }, [reload]);
  useEffect(() => {
    const refreshAfterDetailAction = () => { void reload(); };
    window.addEventListener("aruna:marketplace-orders-updated", refreshAfterDetailAction);
    return () => window.removeEventListener("aruna:marketplace-orders-updated", refreshAfterDetailAction);
  }, [reload]);
  const periodOrders = useMemo(() => filterMarketplaceOrdersByPeriod(orders, filter), [orders, filter]);
  const filtered = useMemo(() => filterMarketplaceOrders(periodOrders, filter), [periodOrders, filter]);
  const summary = useMemo<MarketplaceOrderSummary>(() => ({
    total: periodOrders.length,
    waitingShippingQuote: periodOrders.filter((order) => getMarketplaceOrderStage(order) === "WAITING_SHIPPING_QUOTE").length,
    waitingPayment: periodOrders.filter((order) => getMarketplaceOrderStage(order) === "WAITING_PAYMENT").length,
    paid: periodOrders.filter((order) => getMarketplaceOrderStage(order) === "PAID").length,
    processing: periodOrders.filter((order) => getMarketplaceOrderStage(order) === "PROCESSING").length,
    shipping: periodOrders.filter((order) => ["SHIPPED", "IN_TRANSIT"].includes(getMarketplaceOrderStage(order))).length,
    completed: periodOrders.filter((order) => getMarketplaceOrderStage(order) === "COMPLETED").length,
    cancelled: periodOrders.filter((order) => getMarketplaceOrderStage(order) === "CANCELLED").length,
  }), [periodOrders]);

  return { orders: filtered, summary, filter, setFilter, loading, error, reload };
}
