//=============================================
// apps\web\shared\unit-features\transactions\services\transactions.service.ts
//=============================================

import type {
  TransactionsMode,
  Transaction,
  ApiTransaction,
  TransactionFilter,
  TransactionListResponse,
} from "../types/Transactions.types";

import {
  normalizeTransactionStatus,
  isDateInRange,
  transactionMatchesSearch,
} from "../utils/transactions.utils";

//======================================================
// API BASE
//======================================================

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/api$/, "");

//======================================================
// MAPPER
//======================================================

function mapTransaction(
  item: ApiTransaction,
): Transaction {
  return {
    id: String(item.id),

    order_number:
      item.order_number,

    status:
      normalizeTransactionStatus(
        item.status,
      ),

    tenant_id:
      item.tenant_id,

    unit_uuid:
      item.unit_uuid,

    customer_id:
      item.customer_id,

    customer_name:
      item.customer_name,

    customer_phone:
      item.customer_phone,

    customer_email:
      item.customer_email,

    customer_address:
      item.customer_address,

    subtotal:
      item.subtotal,

    discount:
      item.discount,

    dpp:
      item.dpp,

    tax:
      item.tax,

    service:
      item.service,

    grand_total:
      item.grand_total,

    dp_amount:
      item.dp_amount,

    payment_method:
      item.payment_method as Transaction[
        "payment_method"
      ],

    payment_mode:
      item.payment_mode as Transaction[
        "payment_mode"
      ],

    paid_amount:
      item.paid_amount,

    remaining_amount:
      item.remaining_amount,

    change_amount:
      item.change_amount,

    payment_reference:
      item.payment_reference,

    invoice_number:
      item.invoice_number,

    created_at:
      item.created_at,

    updated_at:
      item.updated_at,

    items:
      Array.isArray(item.items)
        ? item.items
        : [],
  };
}

//======================================================
// RESPONSE PARSER
//======================================================

function extractTransactions(
  result:
    | TransactionListResponse
    | ApiTransaction[]
    | unknown,
): ApiTransaction[] {
  if (Array.isArray(result)) {
    return result as ApiTransaction[];
  }

  if (
    result &&
    typeof result === "object"
  ) {
    const response =
      result as TransactionListResponse;

    if (
      Array.isArray(
        response.data,
      )
    ) {
      return response.data;
    }

    if (
      Array.isArray(
        response.transactions,
      )
    ) {
      return response.transactions;
    }

    if (
      Array.isArray(
        response.items,
      )
    ) {
      return response.items;
    }
  }

  return [];
}

//======================================================
// QUERY
//======================================================

function buildQuery(
  entityId: string,
  mode: TransactionsMode,
  filter?: TransactionFilter,
): string {
  const params =
    new URLSearchParams();

  if (mode === "TENANT") {
    params.set(
      "tenant_id",
      entityId,
    );
  }

  if (
    filter?.status &&
    filter.status !== "all"
  ) {
    params.set(
      "status",
      filter.status,
    );
  }

  return params.toString();
}

//======================================================
// SERVICE
//======================================================

const TransactionsService = {

  //====================================================
  // GET SALES TRANSACTIONS
  //====================================================

  async getTransactions(
    entityId: string,
    mode: TransactionsMode,
    filter?: TransactionFilter,
  ): Promise<Transaction[]> {
    if (!entityId) {
      return [];
    }

    const query =
      buildQuery(
        entityId,
        mode,
        filter,
      );

    const url =
      `${API_BASE}/api/seller/${encodeURIComponent(
        entityId,
      )}/sales${
        query
          ? `?${query}`
          : ""
      }`;

    const response =
      await fetch(
        url,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        },
      );

    const result =
      await response.json();

    if (!response.ok) {
      throw new Error(
        result?.message ||
          "Gagal memuat data penjualan.",
      );
    }

    const raw =
      extractTransactions(
        result,
      );

    let transactions =
      raw.map(
        mapTransaction,
      );

    //==================================================
    // FRONTEND FILTER
    //==================================================

    if (
      filter?.search?.trim()
    ) {
      transactions =
        transactions.filter(
          (transaction) =>
            transactionMatchesSearch(
              transaction,
              filter.search!.trim(),
            ),
        );
    }

    if (
      filter?.paymentMethod &&
      filter.paymentMethod !==
        "all"
    ) {
      transactions =
        transactions.filter(
          (transaction) =>
            transaction.payment_method ===
            filter.paymentMethod,
        );
    }

    if (
      filter?.startDate ||
      filter?.endDate
    ) {
      transactions =
        transactions.filter(
          (transaction) =>
            isDateInRange(
              transaction.created_at,
              filter.startDate,
              filter.endDate,
            ),
        );
    }

    return transactions;
  },

  //====================================================
  // GET SALES TRANSACTION DETAIL
  //====================================================

  async getTransaction(
    entityId: string,
    mode: TransactionsMode,
    transactionId: string,
  ): Promise<Transaction | null> {
    if (
      !entityId ||
      !transactionId
    ) {
      return null;
    }

    const params =
      new URLSearchParams();

    if (mode === "TENANT") {
      params.set(
        "tenant_id",
        entityId,
      );
    }

    const query =
      params.toString();

    const url =
      `${API_BASE}/api/seller/${encodeURIComponent(
        entityId,
      )}/sales/${encodeURIComponent(
        transactionId,
      )}${
        query
          ? `?${query}`
          : ""
      }`;

    const response =
      await fetch(
        url,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        },
      );

    const result =
      await response.json();

    if (!response.ok) {
      throw new Error(
        result?.message ||
          "Gagal memuat detail penjualan.",
      );
    }

    const raw =
      extractTransactions(
        result,
      );

    if (!raw.length) {
      return null;
    }

    return mapTransaction(
      raw[0],
    );
  },
};

export default TransactionsService;