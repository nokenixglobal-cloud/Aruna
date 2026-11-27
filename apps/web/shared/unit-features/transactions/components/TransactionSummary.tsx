//=============================================
// apps\web\shared\unit-features\transactions\components\TransactionSummary.tsx
//=============================================

"use client";

import {
  CircleDollarSign,
  CreditCard,
  ReceiptText,
  WalletCards,
} from "lucide-react";

import SummaryCard from "@/components/ui/cards/SummaryCard";

import type {
  TransactionSummary as TransactionSummaryType,
} from "../types/Transactions.types";

import {
  formatTransactionRupiah,
} from "../utils/transaction.formatter";

type Props = {
  summary: TransactionSummaryType;
};

export default function TransactionSummary({
  summary,
}: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <SummaryCard
        icon={<ReceiptText size={22} />}
        title="Total Transaksi"
        value={String(summary.totalTransactions)}
        description="Jumlah transaksi"
        tone="info"
        variant="glass"
      />

      <SummaryCard
        icon={<CircleDollarSign size={22} />}
        title="Total Nilai"
        value={formatTransactionRupiah(summary.totalAmount)}
        description="Nilai seluruh transaksi"
        tone="neutral"
        variant="glass"
      />

      <SummaryCard
        icon={<CreditCard size={22} />}
        title="Sudah Dibayar"
        value={formatTransactionRupiah(summary.totalPaid)}
        description="Total pembayaran"
        tone="success"
        variant="glass"
      />

      <SummaryCard
        icon={<WalletCards size={22} />}
        title="Sisa Pembayaran"
        value={formatTransactionRupiah(summary.totalRemaining)}
        description="Total belum lunas"
        tone={summary.totalRemaining > 0 ? "warning" : "success"}
        variant="glass"
      />
    </div>
  );
}