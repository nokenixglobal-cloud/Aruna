//=============================================
// apps\web\shared\unit-features\transactions\constants\transaction-status.ts
//=============================================

import type {
  TransactionStatus,
} from "../types/Transactions.types";

//======================================================
// STATUS
//======================================================

export const TRANSACTION_STATUS = {
  DRAFT: "draft",
  WAITING_PAYMENT: "waiting_payment",
  PAID: "paid",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
} as const satisfies Record<
  string,
  TransactionStatus
>;

//======================================================
// STATUS LABEL
//======================================================

export const TRANSACTION_STATUS_LABEL: Record<
  TransactionStatus,
  string
> = {
  draft: "Draft",
  waiting_payment: "Menunggu Pembayaran",
  paid: "Dibayar",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

//======================================================
// STATUS COLOR
//======================================================

export const TRANSACTION_STATUS_COLOR: Record<
  TransactionStatus,
  | "gray"
  | "blue"
  | "green"
  | "red"
  | "yellow"
> = {
  draft: "gray",
  waiting_payment: "yellow",
  paid: "blue",
  completed: "green",
  cancelled: "red",
};

//======================================================
// STATUS OPTIONS
//======================================================

export const TRANSACTION_STATUS_OPTIONS = [
  {
    value: "all",
    label: "Semua Status",
  },
  {
    value: TRANSACTION_STATUS.DRAFT,
    label:
      TRANSACTION_STATUS_LABEL.draft,
  },
  {
    value:
      TRANSACTION_STATUS.WAITING_PAYMENT,
    label:
      TRANSACTION_STATUS_LABEL
        .waiting_payment,
  },
  {
    value: TRANSACTION_STATUS.PAID,
    label:
      TRANSACTION_STATUS_LABEL.paid,
  },
  {
    value:
      TRANSACTION_STATUS.COMPLETED,
    label:
      TRANSACTION_STATUS_LABEL.completed,
  },
  {
    value:
      TRANSACTION_STATUS.CANCELLED,
    label:
      TRANSACTION_STATUS_LABEL.cancelled,
  },
] as const;