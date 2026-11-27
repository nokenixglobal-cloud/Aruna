//=============================================
// apps\web\shared\unit-features\transactions\Transactions.tsx
//=============================================

"use client";

import {
  useMemo,
  useState,
} from "react";

import {
  ReceiptText,
  RefreshCw,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionBar from "@/components/ui/common/ActionBar";
import GlassCard from "@/components/ui/cards/GlassCard";
import SegmentedControl from "@/components/ui/forms/SegmentedControl";

import TransactionSummary from "./components/TransactionSummary";
import TransactionToolbar from "./components/TransactionToolbar";
import TransactionList from "./components/TransactionList";
import TransactionDetail from "./components/TransactionDetail";

import useTransactions from "./hooks/useTransactions";

import type {
  TransactionsMode,
  Transaction,
  TransactionFilter,
} from "./types/Transactions.types";

import {
  calculateTransactionGrandTotal,
} from "./utils/transactions.utils";

//======================================================
// PROPS
//======================================================

type Props = {
  mode: TransactionsMode;
  entityId: string;
};

//======================================================
// COMPONENT
//======================================================

export default function Transactions({
  mode,
  entityId,
}: Props) {
  const [filter, setFilter] =
    useState<TransactionFilter>({
      search: "",
      status: "all",
      paymentMethod: "all",
      startDate: undefined,
      endDate: undefined,
    });

  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);

  const {
    transactions,
    loading,
    error,
    reload,
  } = useTransactions(entityId, mode, filter);

  //====================================================
  // SUMMARY
  //====================================================

  const summary = useMemo(() => {
    const total = transactions.reduce(
      (sum, transaction) =>
        sum + calculateTransactionGrandTotal(transaction),
      0,
    );

    const paid = transactions.reduce(
      (sum, transaction) =>
        sum + Number(transaction.paid_amount ?? 0),
      0,
    );

    const remaining = transactions.reduce(
      (sum, transaction) =>
        sum + Number(transaction.remaining_amount ?? 0),
      0,
    );

    return {
      totalTransactions: transactions.length,
      totalAmount: total,
      totalPaid: paid,
      totalRemaining: remaining,
      totalCancelled: transactions.filter((transaction) =>
        ["cancelled", "canceled"].includes(
          String(transaction.status ?? "")
            .trim()
            .toLowerCase(),
        ),
      ).length,
    };
  }, [transactions]);

  //====================================================
  // VIEW
  //====================================================

  const [view, setView] =
    useState<"all" | "paid" | "remaining">("all");

  const visibleTransactions = useMemo(() => {
    if (view === "paid") {
      return transactions.filter(
        (transaction) =>
          Number(transaction.remaining_amount ?? 0) <= 0,
      );
    }

    if (view === "remaining") {
      return transactions.filter(
        (transaction) =>
          Number(transaction.remaining_amount ?? 0) > 0,
      );
    }

    return transactions;
  }, [transactions, view]);

  //====================================================
  // RENDER
  //====================================================

  return (
    <div className="space-y-5">
      {/* HEADER */}

      <PageHeader
        title="Transaksi"
        subtitle={
          mode === "TENANT"
            ? "Kelola dan pantau seluruh transaksi tenant."
            : "Kelola dan pantau transaksi unit."
        }
        icon={ReceiptText}
        badge={mode === "TENANT" ? "TENANT" : "UNIT"}
        actions={
          <button
            type="button"
            onClick={reload}
            disabled={loading}
            className="
              flex
              h-10
              items-center
              gap-2
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface)]
              px-4
              text-sm
              font-semibold
              text-[var(--fg)]
              transition-all
              hover:border-[var(--brand-primary)]
              hover:bg-[var(--brand-primary-soft)]
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        }
      />

      {/* SUMMARY */}

      <TransactionSummary summary={summary} />

      {/* SEARCH AND FILTERS */}

      <GlassCard className="p-4 sm:p-5">
        <ActionBar
          title="Daftar Transaksi"
          subtitle="Cari, filter, dan lihat detail transaksi."
          icon={<ReceiptText />}
          layout="custom"
          noDivider
          compact
        >
          <TransactionToolbar
            filter={filter}
            onFilterChange={setFilter}
          />
        </ActionBar>
      </GlassCard>

      {/* VIEW FILTER */}

      <GlassCard className="p-3 sm:p-4">
        <SegmentedControl
          value={view}
          onChange={setView}
          options={[
            {
              value: "all",
              label: "Semua",
            },
            {
              value: "paid",
              label: "Sudah Dibayar",
            },
            {
              value: "remaining",
              label: "Belum Lunas",
            },
          ]}
        />
      </GlassCard>

      {/* LIST */}

      <TransactionList
        transactions={visibleTransactions}
        loading={loading}
        error={error}
        onSelect={setSelectedTransaction}
        onRetry={reload}
      />

      {/* DETAIL */}

      <TransactionDetail
        transaction={selectedTransaction}
        open={Boolean(selectedTransaction)}
        onClose={() => setSelectedTransaction(null)}
      />
    </div>
  );
}