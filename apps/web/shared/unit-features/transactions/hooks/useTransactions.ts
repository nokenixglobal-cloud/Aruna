//=============================================
// apps\web\shared\unit-features\transactions\hooks\useTransactions.ts
//=============================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import TransactionsService from "../services/transactions.service";

import type {
  TransactionsMode,
  Transaction,
  TransactionFilter,
} from "../types/Transactions.types";

//======================================================
// HOOK
//======================================================

export default function useTransactions(
  entityId: string,
  mode: TransactionsMode,
  filter?: TransactionFilter,
) {
  const [
    transactions,
    setTransactions,
  ] = useState<Transaction[]>(
    [],
  );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  //====================================================
  // LOAD
  //====================================================

  const load = useCallback(
    async () => {
      if (!entityId) {
        setTransactions([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const data =
          await TransactionsService.getTransactions(
            entityId,
            mode,
            filter,
          );

        setTransactions(data);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Gagal memuat transaksi.";

        setError(message);
        setTransactions([]);
      } finally {
        setLoading(false);
      }
    },
    [
      entityId,
      mode,
      filter?.search,
      filter?.status,
      filter?.paymentMethod,
      filter?.startDate,
      filter?.endDate,
    ],
  );

  //====================================================
  // EFFECT
  //====================================================

  useEffect(() => {
    load();
  }, [load]);

  //====================================================
  // RETURN
  //====================================================

  return {
    transactions,
    loading,
    error,
    reload: load,
  };
}