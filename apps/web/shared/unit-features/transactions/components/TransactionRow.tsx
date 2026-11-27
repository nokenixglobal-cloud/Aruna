//=============================================
// apps\web\shared\unit-features\transactions\components\TransactionRow.tsx
//=============================================

"use client";

import {
  CreditCard,
  ReceiptText,
  UserRound,
} from "lucide-react";

import StatusPill from "@/components/ui/common/StatusPill";

import type {
  Transaction,
} from "../types/Transactions.types";

import {
  formatPaymentMethod,
  formatTransactionCustomer,
  formatTransactionDateTime,
  formatTransactionRupiah,
  formatTransactionStatus,
} from "../utils/transaction.formatter";

//======================================================
// PROPS
//======================================================

type Props = {
  transaction: Transaction;

  onClick?: () => void;
};

//======================================================
// COMPONENT
//======================================================

export default function TransactionRow({
  transaction,
  onClick,
}: Props) {
  const status =
    transaction.status ?? "draft";

  const remaining =
    Number(
      transaction.remaining_amount ?? 0,
    );

  return (
    <tr
      onClick={onClick}
      className="
        cursor-pointer
        border-b
        border-white/5
        transition
        hover:bg-white/5
        focus-within:bg-white/5
      "
    >
      {/* ========================================================
          TRANSACTION
      ======================================================== */}

      <td
        className="
          whitespace-nowrap
          px-3
          py-3
        "
      >
        <div
          className="
            flex
            items-center
            gap-2
          "
        >
          <ReceiptText
            size={15}
            className="
              shrink-0
              text-[var(--brand-primary)]
            "
          />

          <div className="min-w-0">
            <div
              className="
                max-w-[190px]
                truncate
                font-semibold
                text-[var(--fg)]
              "
              title={
                transaction.order_number ||
                undefined
              }
            >
              {transaction.order_number ||
                "-"}
            </div>

            <div
              className="
                mt-0.5
                text-xs
                text-[var(--text-soft)]
              "
            >
              {formatTransactionDateTime(
                transaction.created_at,
              )}
            </div>
          </div>
        </div>
      </td>

      {/* ========================================================
          CUSTOMER
      ======================================================== */}

      <td className="px-3 py-3">
        <div
          className="
            flex
            items-center
            gap-2
          "
        >
          <UserRound
            size={15}
            className="
              shrink-0
              text-[var(--text-soft)]
            "
          />

          <div className="min-w-0">
            <div
              className="
                max-w-[180px]
                truncate
                font-medium
                text-[var(--fg)]
              "
              title={
                formatTransactionCustomer(
                  transaction.customer_name,
                )
              }
            >
              {formatTransactionCustomer(
                transaction.customer_name,
              )}
            </div>

            {transaction.customer_phone && (
              <div
                className="
                  mt-0.5
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                {transaction.customer_phone}
              </div>
            )}
          </div>
        </div>
      </td>

      {/* ========================================================
          PAYMENT
      ======================================================== */}

      <td className="px-3 py-3">
        <div
          className="
            flex
            items-center
            gap-2
          "
        >
          <CreditCard
            size={15}
            className="
              shrink-0
              text-[var(--text-soft)]
            "
          />

          <div>
            <div
              className="
                whitespace-nowrap
                font-medium
                text-[var(--fg)]
              "
            >
              {formatPaymentMethod(
                transaction.payment_method,
              )}
            </div>

            {remaining > 0 && (
              <div
                className="
                  mt-0.5
                  whitespace-nowrap
                  text-xs
                  font-medium
                  text-[var(--warning)]
                "
              >
                Sisa{" "}
                {formatTransactionRupiah(
                  remaining,
                )}
              </div>
            )}
          </div>
        </div>
      </td>

      {/* ========================================================
          TOTAL
      ======================================================== */}

      <td
        className="
          whitespace-nowrap
          px-3
          py-3
          font-semibold
          text-[var(--fg)]
        "
      >
        {formatTransactionRupiah(
          transaction.grand_total,
        )}
      </td>

      {/* ========================================================
          STATUS
      ======================================================== */}

      <td className="px-3 py-3">
        <StatusPill
          status={
            status === "completed"
              ? "success"
              : status === "cancelled"
                ? "danger"
                : status ===
                    "waiting_payment"
                  ? "pending"
                  : status === "paid"
                    ? "approved"
                    : "draft"
          }
          label={formatTransactionStatus(
            status,
          )}
          size="sm"
        />
      </td>
    </tr>
  );
}