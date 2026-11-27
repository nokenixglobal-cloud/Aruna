//======================================================
// apps\web\shared\unit-features\penjualan\constants\order-status.ts
//======================================================

import type { OrderStatus } from "../types/order";

/* =====================================================
   ORDER STATUS
===================================================== */

export const ORDER_STATUS = {
  DRAFT: "draft",
  WAITING_PAYMENT: "waiting_payment",
  PAID: "paid",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
} as const satisfies Record<string, OrderStatus>;

/* =====================================================
   ORDER STATUS OPTIONS
===================================================== */

export const ORDER_STATUS_OPTIONS = [
  {
    value: ORDER_STATUS.DRAFT,
    label: "Draft",
  },
  {
    value: ORDER_STATUS.WAITING_PAYMENT,
    label: "Menunggu Pembayaran",
  },
  {
    value: ORDER_STATUS.PAID,
    label: "Sudah Dibayar",
  },
  {
    value: ORDER_STATUS.COMPLETED,
    label: "Selesai",
  },
  {
    value: ORDER_STATUS.CANCELLED,
    label: "Dibatalkan",
  },
] as const;

/* =====================================================
   ORDER STATUS COLORS
===================================================== */

export const ORDER_STATUS_COLOR = {
  [ORDER_STATUS.DRAFT]: "secondary",
  [ORDER_STATUS.WAITING_PAYMENT]: "warning",
  [ORDER_STATUS.PAID]: "success",
  [ORDER_STATUS.COMPLETED]: "primary",
  [ORDER_STATUS.CANCELLED]: "destructive",
} as const;