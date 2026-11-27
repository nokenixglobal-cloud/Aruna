//=============================================
// apps\web\shared\unit-features\transactions\utils\transaction.formatter.ts
//=============================================

import dayjs from "dayjs";
import "dayjs/locale/id";

import type {
  TransactionPaymentMethod,
} from "../types/Transactions.types";

import {
  TRANSACTION_STATUS_LABEL,
} from "../constants/transaction-status";

dayjs.locale("id");

//======================================================
// EMPTY
//======================================================

export function formatEmpty(
  value: unknown,
  fallback = "-",
): string {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return fallback;
  }

  return String(value);
}

//======================================================
// CUSTOMER
//======================================================

export function formatTransactionCustomer(
  name?: string,
): string {
  return name?.trim() || "Customer Umum";
}

export function formatTransactionPhone(
  phone?: string,
): string {
  return phone?.trim() || "-";
}

//======================================================
// NUMBER
//======================================================

export function formatNumber(
  value: unknown,
): string {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return "0";
  }

  return number.toLocaleString(
    "id-ID",
  );
}

//======================================================
// RUPIAH
//======================================================

export function formatTransactionRupiah(
  value: unknown,
  prefix = true,
): string {
  const number = Number(value);

  const amount = Number.isFinite(
    number,
  )
    ? number
    : 0;

  const formatted =
    amount.toLocaleString(
      "id-ID",
      {
        maximumFractionDigits: 0,
      },
    );

  return prefix
    ? `Rp ${formatted}`
    : formatted;
}

//======================================================
// PAYMENT METHOD
//======================================================

export function formatPaymentMethod(
  method?: TransactionPaymentMethod,
): string {
  switch (method) {
    case "CASH":
      return "Tunai";

    case "BANK_TRANSFER":
      return "Transfer Bank";

    case "QRIS":
      return "QRIS";

    case "E-WALLET":
      return "E-Wallet";

    case "DEBIT":
      return "Debit";

    case "CREDIT":
      return "Kredit";

    case "GIRO":
      return "Giro";

    case "CHEQUE":
      return "Cheque";

    default:
      return "-";
  }
}

//======================================================
// PAYMENT MODE
//======================================================

export function formatPaymentMode(
  mode?: "full" | "dp",
): string {
  return mode === "dp"
    ? "DP"
    : mode === "full"
      ? "Lunas"
      : "-";
}

//======================================================
// STATUS
//======================================================

export function formatTransactionStatus(
  status?: string,
): string {
  if (
    !status ||
    !(status in
      TRANSACTION_STATUS_LABEL)
  ) {
    return "-";
  }

  return (
    TRANSACTION_STATUS_LABEL[
      status as keyof typeof TRANSACTION_STATUS_LABEL
    ] ?? "-"
  );
}

//======================================================
// DATE
//======================================================

export function formatTransactionDate(
  value?: string,
): string {
  if (!value) {
    return "-";
  }

  const parsed =
    dayjs(value);

  if (!parsed.isValid()) {
    return "-";
  }

  return parsed.format(
    "DD MMM YYYY",
  );
}

export function formatTransactionDateTime(
  value?: string,
): string {
  if (!value) {
    return "-";
  }

  const parsed =
    dayjs(value);

  if (!parsed.isValid()) {
    return "-";
  }

  return parsed.format(
    "DD MMM YYYY • HH:mm",
  );
}