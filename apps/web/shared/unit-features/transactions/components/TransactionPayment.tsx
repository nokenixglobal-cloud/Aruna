//=============================================
// apps\web\shared\unit-features\transactions\components\TransactionPayment.tsx
//=============================================

"use client";

import {
  Banknote,
  CreditCard,
  WalletCards,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import StatusPill from "@/components/ui/common/StatusPill";

import type {
  Transaction,
} from "../types/Transactions.types";

import {
  formatPaymentMethod,
  formatPaymentMode,
  formatTransactionRupiah,
} from "../utils/transaction.formatter";

//======================================================
// PROPS
//======================================================

type Props = {
  transaction: Transaction;
};

//======================================================
// PAYMENT ICON
//======================================================

function getPaymentIcon(
  method?: string,
) {
  switch (method) {
    case "CASH":
      return Banknote;

    case "BANK_TRANSFER":
    case "QRIS":
    case "E-WALLET":
    case "DEBIT":
    case "CREDIT":
    case "GIRO":
    case "CHEQUE":
    default:
      return CreditCard;
  }
}

//======================================================
// COMPONENT
//======================================================

export default function TransactionPayment({
  transaction,
}: Props) {
  const PaymentIcon =
    getPaymentIcon(
      transaction.payment_method,
    );

  const total =
    Number(
      transaction.grand_total ?? 0,
    );

  const paid =
    Number(
      transaction.paid_amount ?? 0,
    );

  const remaining =
    Number(
      transaction.remaining_amount ??
        Math.max(total - paid, 0),
    );

  const change =
    Number(
      transaction.change_amount ?? 0,
    );

  return (
    <GlassCard
      mode="soft"
      className="space-y-4"
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          flex
          items-center
          justify-between
          gap-3
        "
      >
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
              h-10
              w-10
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--brand-primary)]
            "
          >
            <WalletCards
              size={18}
            />
          </div>

          <div>
            <p
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Informasi Pembayaran
            </p>

            <p
              className="
                text-xs
                text-[var(--text-soft)]
              "
            >
              Ringkasan pembayaran transaksi
            </p>
          </div>
        </div>

        <StatusPill
          status={
            remaining > 0
              ? "pending"
              : "success"
          }
          label={
            remaining > 0
              ? "Belum Lunas"
              : "Lunas"
          }
          size="sm"
        />
      </div>

      {/* =================================================
          METHOD
      ================================================= */}

      <div
        className="
          flex
          items-center
          gap-3
          rounded-xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          p-3
        "
      >
        <div
          className="
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-lg
            bg-[var(--card)]
            text-[var(--brand-primary)]
          "
        >
          <PaymentIcon
            size={17}
          />
        </div>

        <div className="min-w-0">
          <p
            className="
              text-xs
              text-[var(--text-soft)]
            "
          >
            Metode Pembayaran
          </p>

          <p
            className="
              mt-0.5
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            {formatPaymentMethod(
              transaction.payment_method,
            )}
          </p>
        </div>

        {transaction.payment_mode && (
          <StatusPill
            label={formatPaymentMode(
              transaction.payment_mode,
            )}
            color="blue"
            size="xs"
            variant="soft"
            className="ml-auto"
          />
        )}
      </div>

      {/* =================================================
          TOTALS
      ================================================= */}

      <div
        className="
          space-y-3
          rounded-xl
          bg-[var(--surface-soft)]
          p-4
        "
      >
        <div
          className="
            flex
            items-center
            justify-between
            gap-3
            text-sm
          "
        >
          <span className="text-[var(--text-soft)]">
            Total Tagihan
          </span>

          <span className="font-semibold text-[var(--fg)]">
            {formatTransactionRupiah(
              total,
            )}
          </span>
        </div>

        <div
          className="
            flex
            items-center
            justify-between
            gap-3
            text-sm
          "
        >
          <span className="text-[var(--text-soft)]">
            Dibayar
          </span>

          <span className="font-semibold text-[var(--success)]">
            {formatTransactionRupiah(
              paid,
            )}
          </span>
        </div>

        <div
          className="
            h-px
            bg-[var(--border-soft)]
          "
        />

        <div
          className="
            flex
            items-center
            justify-between
            gap-3
          "
        >
          <span
            className="
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            Sisa Pembayaran
          </span>

          <span
            className="
              text-base
              font-bold
              text-[var(--warning)]
            "
          >
            {formatTransactionRupiah(
              remaining,
            )}
          </span>
        </div>

        {change > 0 && (
          <div
            className="
              flex
              items-center
              justify-between
              gap-3
              rounded-lg
              bg-[var(--success-soft)]
              px-3
              py-2
            "
          >
            <span
              className="
                text-xs
                font-medium
                text-[var(--success)]
              "
            >
              Kembalian
            </span>

            <span
              className="
                text-sm
                font-bold
                text-[var(--success)]
              "
            >
              {formatTransactionRupiah(
                change,
              )}
            </span>
          </div>
        )}
      </div>

      {/* =================================================
          REFERENCE
      ================================================= */}

      {transaction.payment_reference && (
        <div
          className="
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface)]
            p-3
          "
        >
          <p
            className="
              text-[11px]
              font-medium
              uppercase
              tracking-wider
              text-[var(--text-soft)]
            "
          >
            Referensi Pembayaran
          </p>

          <p
            className="
              mt-1
              break-all
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            {
              transaction.payment_reference
            }
          </p>
        </div>
      )}
    </GlassCard>
  );
}