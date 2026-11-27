//======================================================================
//apps\web\shared\unit-features\pesanan-marketplace\types\MarketplaceOrders.types.ts
//======================================================================

import type { Order, OrderMode } from "@/shared/unit-features/pesanan/types/Orders.types";

export type MarketplaceOrder = Order;
export type MarketplaceOrdersProps = {
  mode: OrderMode;
  showHeader?: boolean;
  entityLabel: string;
  entityId: string;
  fetchUrl: string;
  saveUrl?: string;
  backUrl?: string;
  itemLabel?: string;
};

export type MarketplaceOrderStage =
  | "WAITING_SHIPPING_QUOTE"
  | "WAITING_PAYMENT"
  | "PAID"
  | "PROCESSING"
  | "SHIPPED"
  | "IN_TRANSIT"
  | "COMPLETED"
  | "CANCELLED"
  | "OTHER";

export type MarketplaceOrderPeriod =
  | "TODAY"
  | "LAST_7_DAYS"
  | "THIS_MONTH"
  | "ALL"
  | "CUSTOM";

export type MarketplaceOrderFilter = {
  search: string;
  stage: MarketplaceOrderStage | "";
  period: MarketplaceOrderPeriod;
  dateFrom: string;
  dateTo: string;
};

export type MarketplaceOrderSummary = {
  total: number;
  waitingShippingQuote: number;
  waitingPayment: number;
  paid: number;
  processing: number;
  shipping: number;
  completed: number;
  cancelled: number;
};
