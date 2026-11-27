//======================================================
// apps\web\shared\unit-features\penjualan\services\order.service.ts
//======================================================

import { mapOrders } from "../mappers/order.mapper";
import { ORDER_STATUS } from "../constants/order-status";

import type { ApiOrder, Order } from "../types/order";
import type { PenjualanMode } from "../pages/PenjualanPage";

//======================================================
// CONFIG
//======================================================

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "";

//======================================================
// SERVICE
//======================================================

export default class OrderService {
  //====================================================
  // GET PENDING ORDERS
  //====================================================

  static async getPendingOrders(
    entityId: string,
    mode: PenjualanMode,
  ): Promise<Order[]> {
    if (!entityId) {
      return [];
    }

    const params = new URLSearchParams({ source: "dashboard" });

    if (mode === "TENANT") {
      params.set("tenant_id", entityId);
    } else {
      params.set("unit_uuid", entityId);
    }

    const response = await fetch(
      `${API_BASE}/inventory/orders?${params.toString()}`,
      {
        credentials: "include",
      },
    );

    if (!response.ok) {
      throw new Error(
        "Gagal memuat data pesanan.",
      );
    }

    const result = await response.json();

    const raw = Array.isArray(result)
      ? result
      : result?.data ||
        result?.orders ||
        result?.items ||
        [];

    const orders = mapOrders(
      raw as ApiOrder[],
    );

    return orders.filter(
      (order) =>
        order.status ===
        ORDER_STATUS.WAITING_PAYMENT,
    );
  }

  //====================================================
  // GET ORDER
  //====================================================

  static async getOrder(
    entityId: string,
    mode: PenjualanMode,
    orderId: string,
  ): Promise<Order | null> {
    const orders =
      await this.getPendingOrders(
        entityId,
        mode,
      );

    return (
      orders.find(
        (order) =>
          order.id === orderId,
      ) ?? null
    );
  }
}
