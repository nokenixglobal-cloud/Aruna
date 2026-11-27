"use client";

import { useCallback, useEffect, useState } from "react";
import { getSystemCashAccounts, getSystemLedgerEntries } from "../services/cash-ledger.service";
import type { LedgerFilters, LedgerPagination, SystemAccountSummary, SystemCashAccount, SystemLedgerEntry, SystemLedgerSummary } from "../types/cash-ledger.types";

const EMPTY_ACCOUNT_SUMMARY: SystemAccountSummary = { account_count: 0, active_count: 0, total_balance: 0 };
const EMPTY_LEDGER_SUMMARY: SystemLedgerSummary = { entry_count: 0, amount_in: 0, amount_out: 0 };
const EMPTY_PAGINATION: LedgerPagination = { page: 1, page_size: 50, total: 0, page_count: 1 };

export function useCashLedger() {
  const [filters, setFilters] = useState<LedgerFilters>({ accountId: "ALL", direction: "ALL", search: "", dateFrom: "", dateTo: "" });
  const [page, setPage] = useState(1);
  const [accounts, setAccounts] = useState<SystemCashAccount[]>([]);
  const [accountSummary, setAccountSummary] = useState(EMPTY_ACCOUNT_SUMMARY);
  const [entries, setEntries] = useState<SystemLedgerEntry[]>([]);
  const [summary, setSummary] = useState(EMPTY_LEDGER_SUMMARY);
  const [pagination, setPagination] = useState(EMPTY_PAGINATION);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [accountResult, entryResult] = await Promise.all([getSystemCashAccounts(), getSystemLedgerEntries(filters, page)]);
      setAccounts(accountResult.data || []);
      setAccountSummary(accountResult.summary || EMPTY_ACCOUNT_SUMMARY);
      setEntries(entryResult.data || []);
      setSummary(entryResult.summary || EMPTY_LEDGER_SUMMARY);
      setPagination(entryResult.pagination || EMPTY_PAGINATION);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Mutasi kas/bank gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { void reload(); }, [reload]);
  const updateFilters = (update: (current: LedgerFilters) => LedgerFilters) => { setFilters(update); setPage(1); };
  return { filters, setFilters: updateFilters, page, setPage, accounts, accountSummary, entries, summary, pagination, loading, error, reload };
}
