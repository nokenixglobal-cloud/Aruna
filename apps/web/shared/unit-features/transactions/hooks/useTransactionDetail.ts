//=============================================
// apps\web\shared\unit-features\transactions\hooks\useTransactionDetail.ts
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
} from "../types/Transactions.types";

//======================================================
// HOOK
//======================================================

export default function useTransactionDetail(
  entityId: string,
  mode: TransactionsMode,
  transactionId?: string,
) {
  const [
    transaction,
    setTransaction,
  ] = useState<Transaction | null>(
    null,
  );

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  //====================================================
  // LOAD
  //====================================================

  const load = useCallback(
    async () => {
      if (
        !entityId ||
        !transactionId
      ) {
        setTransaction(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const data =
          await TransactionsService.getTransaction(
            entityId,
            mode,
            transactionId,
          );

        setTransaction(data);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Gagal memuat detail transaksi.";

        setError(message);
        setTransaction(null);
      } finally {
        setLoading(false);
      }
    },
    [
      entityId,
      mode,
      transactionId,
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
    transaction,
    loading,
    error,
    reload: load,
  };
}