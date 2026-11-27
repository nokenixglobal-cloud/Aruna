//======================================================================
//apps\web\shared\unit-features\pesanan-marketplace\utils\marketplace-orders.utils.ts
//======================================================================

import { mapOrders } from "@/shared/unit-features/pesanan/utils/orders.utils";
import type {
  MarketplaceOrder,
  MarketplaceOrderFilter,
  MarketplaceOrderPeriod,
  MarketplaceOrderStage,
} from "../types/MarketplaceOrders.types";

export { mapOrders };

export function getMarketplaceOrderStage(order: MarketplaceOrder): MarketplaceOrderStage {
  const orderStatus = String(order.status ?? "").toUpperCase();
  const paymentStatus = String(order.payment_status ?? "").toUpperCase();
  const shippingStatus = String(order.shipping_status ?? "").toUpperCase();
  const hasAssembledItems = (order.items ?? []).some(
    (item) => String(item.product_type ?? "").toLowerCase() === "assembled",
  );
  const productionStatus = hasAssembledItems
    ? String(order.production_status ?? "").toUpperCase()
    : "";

  if ([orderStatus, paymentStatus].some((value) => /CANCEL|REJECT|VOID|FAILED|FAIL/.test(value))) return "CANCELLED";
  if (["QUOTE_PENDING", "QUOTE_OFFERED"].includes(shippingStatus)) return "WAITING_SHIPPING_QUOTE";
  if (/UNPAID|WAITING|AWAITING|PENDING/.test(paymentStatus) || (paymentStatus !== "PAID" && /WAITING|AWAITING|PENDING/.test(orderStatus))) return "WAITING_PAYMENT";
  if ([orderStatus, shippingStatus].some((value) => /COMPLETE|DELIVERED|SUCCESS|DONE/.test(value))) return "COMPLETED";
  if ([orderStatus, shippingStatus].some((value) => /IN_TRANSIT|PICKED_UP|BOOKED/.test(value))) return "IN_TRANSIT";
  if ([orderStatus, shippingStatus].some((value) => /SHIPPED/.test(value))) return "SHIPPED";
  if (/PAID/.test(paymentStatus)) {
    if ([orderStatus, productionStatus].some((value) => /QUEUE|PROCESS|PRODUCTION|PACK|SHIP|PICKUP/.test(value))) return "PROCESSING";
    return "PAID";
  }
  if ([orderStatus, productionStatus].some((value) => /QUEUE|PROCESS|PRODUCTION|PACK|SHIP|PICKUP/.test(value))) return "PROCESSING";
  return "OTHER";
}

export function getMarketplaceStageLabel(stage: MarketplaceOrderStage): string {
  const labels: Record<MarketplaceOrderStage, string> = {
    WAITING_SHIPPING_QUOTE: "Perlu konfirmasi ongkir",
    WAITING_PAYMENT: "Menunggu pembayaran",
    PAID: "Sudah dibayar",
    PROCESSING: "Sedang diproses",
    SHIPPED: "Dikirim",
    IN_TRANSIT: "Dalam perjalanan",
    COMPLETED: "Selesai",
    CANCELLED: "Dibatalkan",
    OTHER: "Perlu ditinjau",
  };
  return labels[stage];
}

export function getMarketplaceStageColor(stage: MarketplaceOrderStage): "green" | "amber" | "blue" | "red" | "gray" {
  if (["PAID", "COMPLETED"].includes(stage)) return "green";
  if (["SHIPPED", "IN_TRANSIT"].includes(stage)) return "blue";
  if (["WAITING_PAYMENT", "WAITING_SHIPPING_QUOTE", "PROCESSING"].includes(stage)) return "amber";
  if (stage === "CANCELLED") return "red";
  return "gray";
}

function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDateRange(period: MarketplaceOrderPeriod, dateFrom: string, dateTo: string) {
  const today = new Date();
  const todayKey = localDateKey(today);

  if (period === "TODAY") return { from: todayKey, to: todayKey };
  if (period === "LAST_7_DAYS") {
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6);
    return { from: localDateKey(start), to: todayKey };
  }
  if (period === "THIS_MONTH") {
    return { from: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-01`, to: todayKey };
  }
  if (period === "CUSTOM") return { from: dateFrom, to: dateTo };
  return { from: "", to: "" };
}

export function filterMarketplaceOrdersByPeriod(orders: MarketplaceOrder[], filter: MarketplaceOrderFilter): MarketplaceOrder[] {
  if (filter.period === "CUSTOM" && !filter.dateFrom && !filter.dateTo) return [];
  const range = getDateRange(filter.period, filter.dateFrom, filter.dateTo);
  return orders.filter((order) => {
    const date = String(order.order_date ?? order.created_at ?? "").slice(0, 10);
    if (!date) return filter.period === "ALL";
    if (range.from && date < range.from) return false;
    if (range.to && date > range.to) return false;
    return true;
  });
}

export function filterMarketplaceOrders(orders: MarketplaceOrder[], filter: MarketplaceOrderFilter): MarketplaceOrder[] {
  const query = filter.search.trim().toLocaleLowerCase("id-ID");
  return orders.filter((order) => {
    const matchesQuery = !query || [order.order_number, order.customer_name, order.customer_phone, order.customer_email]
      .some((value) => String(value ?? "").toLocaleLowerCase("id-ID").includes(query));
    const matchesStage = !filter.stage || getMarketplaceOrderStage(order) === filter.stage;
    return matchesQuery && matchesStage;
  });
}

export function getMarketplaceStatusColor(status: string): "green" | "amber" | "red" | "gray" {
  const value = status.toLowerCase();
  if (["paid", "completed", "complete", "done", "delivered", "success"].some((item) => value.includes(item))) return "green";
  if (["waiting", "pending", "unpaid", "queue", "process", "production"].some((item) => value.includes(item))) return "amber";
  if (["cancel", "reject", "failed", "void"].some((item) => value.includes(item))) return "red";
  return "gray";
}

export function formatMarketplaceDate(value?: string | null): string {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("id-ID", {
    day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}
