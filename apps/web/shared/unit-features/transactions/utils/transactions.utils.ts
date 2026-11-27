//=============================================
// apps\web\shared\unit-features\transactions\utils\transactions.utils.ts
//=============================================

import type {
  Transaction,
  TransactionItem,
  TransactionStatus,
} from "../types/Transactions.types";

import {
  TRANSACTION_STATUS,
} from "../constants/transaction-status";

//======================================================
// NUMBER
//======================================================

export function toNumber(
  value: unknown,
): number {
  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : 0;
}

//======================================================
// STATUS
//======================================================

export function normalizeTransactionStatus(
  value: unknown,
): TransactionStatus {
  const status =
    String(value ?? "")
      .trim()
      .toLowerCase();

  switch (status) {
    case TRANSACTION_STATUS.DRAFT:
      return "draft";

    case TRANSACTION_STATUS.WAITING_PAYMENT:
      return "waiting_payment";

    case TRANSACTION_STATUS.PAID:
      return "paid";

    case TRANSACTION_STATUS.COMPLETED:
      return "completed";

    case TRANSACTION_STATUS.CANCELLED:
      return "cancelled";

    default:
      return "draft";
  }
}

//======================================================
// ITEM TOTAL
//======================================================

export function calculateTransactionItemTotal(
  item: Pick<
    TransactionItem,
    "quantity" | "price"
  >,
): number {
  return (
    toNumber(item.price) *
    toNumber(item.quantity)
  );
}

//======================================================
// TRANSACTION TOTAL
//======================================================

export function calculateTransactionSubtotal(
  transaction: Pick<
    Transaction,
    "subtotal" | "items"
  >,
): number {
  if (
    transaction.subtotal !==
    undefined
  ) {
    return toNumber(
      transaction.subtotal,
    );
  }

  return transaction.items.reduce(
    (total, item) =>
      total +
      toNumber(
        item.subtotal ??
          calculateTransactionItemTotal(
            item,
          ),
      ),
    0,
  );
}

export function calculateTransactionGrandTotal(
  transaction: Pick<
    Transaction,
    | "grand_total"
    | "subtotal"
    | "discount"
    | "tax"
    | "service"
    | "items"
  >,
): number {
  if (
    transaction.grand_total !==
    undefined
  ) {
    return toNumber(
      transaction.grand_total,
    );
  }

  const subtotal =
    calculateTransactionSubtotal(
      transaction,
    );

  const discount =
    Math.min(
      toNumber(
        transaction.discount,
      ),
      subtotal,
    );

  const dpp = Math.max(
    subtotal - discount,
    0,
  );

  return (
    dpp +
    toNumber(transaction.tax) +
    toNumber(transaction.service)
  );
}

//======================================================
// PAYMENT
//======================================================

export function calculateTransactionRemaining(
  transaction: Pick<
    Transaction,
    "grand_total" | "paid_amount"
  >,
): number {
  const total =
    toNumber(
      transaction.grand_total,
    );

  const paid =
    toNumber(
      transaction.paid_amount,
    );

  return Math.max(
    total - paid,
    0,
  );
}

//======================================================
// DATE
//======================================================

export function isDateInRange(
  value: string | undefined,
  startDate?: string,
  endDate?: string,
): boolean {
  if (!value) {
    return false;
  }

  const date =
    value.slice(0, 10);

  if (
    startDate &&
    date < startDate
  ) {
    return false;
  }

  if (
    endDate &&
    date > endDate
  ) {
    return false;
  }

  return true;
}

//======================================================
// SEARCH
//======================================================

export function transactionMatchesSearch(
  transaction: Transaction,
  search?: string,
): boolean {
  if (!search?.trim()) {
    return true;
  }

  const query =
    search
      .trim()
      .toLowerCase();

  const searchable = [
    transaction.order_number,
    transaction.invoice_number,
    transaction.customer_name,
    transaction.customer_phone,
    transaction.payment_reference,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return searchable.includes(query);
}