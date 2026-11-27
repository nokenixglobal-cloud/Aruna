//=============================================
// apps\web\shared\unit-features\transactions\components\TransactionHeader.tsx
//=============================================

"use client";

import {
  ReceiptText,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import StatusPill from "@/components/ui/common/StatusPill";

import type {
  Transaction,
  TransactionsMode,
} from "../types/Transactions.types";

import {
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
  mode?: TransactionsMode;
};

//======================================================
// COMPONENT
//======================================================

export default function TransactionHeader({
  transaction,
  mode,
}: Props) {
  const status =
    transaction.status ?? "draft";

  return (
    <GlassCard
      mode="soft"
      className="overflow-hidden"
    >
      <div
        className="
          flex
          flex-col
          gap-4
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >
        {/* =================================================
            LEFT
        ================================================= */}

        <div className="min-w-0">
          <div
            className="
              flex
              items-center
              gap-3
            "
          >
            <div
              className="
                flex
                h-11
                w-11
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-[var(--brand-primary-soft)]
                text-[var(--brand-primary)]
              "
            >
              <ReceiptText
                size={20}
              />
            </div>

            <div className="min-w-0">
              <p
                className="
                  truncate
                  text-base
                  font-bold
                  text-[var(--fg)]
                "
              >
                {transaction.order_number}
              </p>

              <p
                className="
                  mt-0.5
                  truncate
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                {formatTransactionDateTime(
                  transaction.created_at,
                )}
              </p>
            </div>
          </div>

          <div
            className="
              mt-3
              flex
              flex-wrap
              items-center
              gap-x-4
              gap-y-1
              text-xs
            "
          >
            <span className="text-[var(--text-soft)]">
              Customer:
              <span
                className="
                  ml-1
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {formatTransactionCustomer(
                  transaction.customer_name,
                )}
              </span>
            </span>

            {mode && (
              <span className="text-[var(--text-soft)]">
                Scope:
                <span
                  className="
                    ml-1
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  {mode}
                </span>
              </span>
            )}
          </div>
        </div>

        {/* =================================================
            RIGHT
        ================================================= */}

        <div
          className="
            flex
            shrink-0
            flex-col
            items-start
            gap-2
            sm:items-end
          "
        >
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
          />

          <p
            className="
              text-lg
              font-bold
              tracking-tight
              text-[var(--fg)]
            "
          >
            {formatTransactionRupiah(
              transaction.grand_total,
            )}
          </p>
        </div>
      </div>
    </GlassCard>
  );
}