//======================================================
// apps\web\shared\unit-features\penjualan\hooks\usePendingOrders.ts
//======================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import OrderService from "../services/order.service";
import type { Order } from "../types/order";
import type { PenjualanMode } from "../pages/PenjualanPage";

//======================================================
// PROPS
//======================================================

interface UsePendingOrdersProps {
  mode: PenjualanMode;
  entityId: string;
}

//======================================================
// HOOK
//======================================================

export default function usePendingOrders({
  mode,
  entityId,
}: UsePendingOrdersProps) {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);

  //====================================================
  // LOAD ORDERS
  //====================================================

  const loadOrders = useCallback(async () => {
    if (!entityId) {
      setOrders([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const result =
        await OrderService.getPendingOrders(
          entityId,
          mode,
        );

      setOrders(result);
    } catch (err: any) {
      console.error(err);

      setError(
        err?.message ??
          "Gagal memuat pesanan.",
      );
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [entityId, mode]);

  //====================================================
  // EFFECT
  //====================================================

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  //====================================================
  // RETURN
  //====================================================

  return {
    loading,
    error,
    orders,
    reload: loadOrders,
  };
}