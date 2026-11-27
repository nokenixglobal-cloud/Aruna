//=============================================
// apps\web\shared\unit-features\transactions\components\TransactionDetail.tsx
//=============================================

"use client";

import {
  MapPin,
  Phone,
  ReceiptText,
  UserRound,
} from "lucide-react";

import SidePanel from "@/components/ui/common/SidePanel";
import GlassCard from "@/components/ui/cards/GlassCard";

import TransactionHeader from "./TransactionHeader";
import TransactionPayment from "./TransactionPayment";

import type {
  Transaction,
  TransactionsMode,
} from "../types/Transactions.types";

import {
  formatTransactionCustomer,
  formatTransactionRupiah,
} from "../utils/transaction.formatter";

//======================================================
// PROPS
//======================================================

type Props = {
  transaction:
    | Transaction
    | null;

  open: boolean;

  onClose: () => void;

  mode?: TransactionsMode;
};

//======================================================
// COMPONENT
//======================================================

export default function TransactionDetail({
  transaction,
  open,
  onClose,
  mode,
}: Props) {
  if (!transaction) {
    return null;
  }

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title="Detail Transaksi"
      description={
        transaction.order_number
      }
      width="xl"
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <TransactionHeader
        transaction={transaction}
        mode={mode}
      />

      {/* =================================================
          CUSTOMER
      ================================================= */}

      <GlassCard
        mode="soft"
        className="space-y-4"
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
            <UserRound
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
              Informasi Customer
            </p>

            <p
              className="
                text-xs
                text-[var(--text-soft)]
              "
            >
              Data pelanggan transaksi
            </p>
          </div>
        </div>

        <div
          className="
            grid
            gap-3
          "
        >
          <div
            className="
              rounded-xl
              bg-[var(--surface-soft)]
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
              Nama
            </p>

            <p
              className="
                mt-1
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              {formatTransactionCustomer(
                transaction.customer_name,
              )}
            </p>
          </div>

          {transaction.customer_phone && (
            <div
              className="
                flex
                items-center
                gap-3
                rounded-xl
                bg-[var(--surface-soft)]
                p-3
              "
            >
              <Phone
                size={16}
                className="
                  text-[var(--text-soft)]
                "
              />

              <span
                className="
                  text-sm
                  text-[var(--fg)]
                "
              >
                {transaction.customer_phone}
              </span>
            </div>
          )}

          {transaction.customer_address && (
            <div
              className="
                flex
                items-start
                gap-3
                rounded-xl
                bg-[var(--surface-soft)]
                p-3
              "
            >
              <MapPin
                size={16}
                className="
                  mt-0.5
                  shrink-0
                  text-[var(--text-soft)]
                "
              />

              <span
                className="
                  text-sm
                  leading-5
                  text-[var(--fg)]
                "
              >
                {
                  transaction.customer_address
                }
              </span>
            </div>
          )}
        </div>
      </GlassCard>

      {/* =================================================
          ITEMS
      ================================================= */}

      <GlassCard
        mode="soft"
        className="space-y-4"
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
            <ReceiptText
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
              Detail Item
            </p>

            <p
              className="
                text-xs
                text-[var(--text-soft)]
              "
            >
              Produk dalam transaksi
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {transaction.items.map(
            (item) => (
              <div
                key={item.id}
                className="
                  flex
                  items-start
                  justify-between
                  gap-3
                  rounded-xl
                  bg-[var(--surface-soft)]
                  p-3
                "
              >
                <div className="min-w-0">
                  <p
                    className="
                      truncate
                      text-sm
                      font-semibold
                      text-[var(--fg)]
                    "
                  >
                    {item.name}
                  </p>

                  <p
                    className="
                      mt-1
                      text-xs
                      text-[var(--text-soft)]
                    "
                  >
                    {item.quantity}{" "}
                    {item.unit_name ||
                      "Pcs"}{" "}
                    ×{" "}
                    {formatTransactionRupiah(
                      item.price,
                    )}
                  </p>
                </div>

                <p
                  className="
                    shrink-0
                    text-sm
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  {formatTransactionRupiah(
                    item.subtotal ??
                      item.quantity *
                        item.price,
                  )}
                </p>
              </div>
            ),
          )}
        </div>
      </GlassCard>

      {/* =================================================
          PAYMENT
      ================================================= */}

      <TransactionPayment
        transaction={
          transaction
        }
      />
    </SidePanel>
  );
}