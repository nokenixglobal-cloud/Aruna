"use client";

import { useCallback, useEffect, useState } from "react";
import { getSystemReceipts } from "../services/receipt.service";
import type { ReceiptFilters, ReceiptPagination, ReceiptSummary, SystemReceipt } from "../types/receipt.types";

const EMPTY_SUMMARY: ReceiptSummary = { receipt_count: 0, total_amount: 0, amount_this_month: 0, subscription_receipt_count: 0, marketplace_receipt_count: 0 };
const EMPTY_PAGINATION: ReceiptPagination = { page: 1, page_size: 50, total: 0, page_count: 1 };

export function useReceipts() {
  const [filters, setFilters] = useState<ReceiptFilters>({ search: "", sourceType: "ALL", dateFrom: "", dateTo: "" });
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<SystemReceipt[]>([]);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [pagination, setPagination] = useState(EMPTY_PAGINATION);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const initialSearch = new URLSearchParams(window.location.search).get("search")?.trim();
    if (initialSearch) setFilters((current) => ({ ...current, search: initialSearch }));
  }, []);

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getSystemReceipts(filters, page);
      setRows(result.data || []);
      setSummary(result.summary || EMPTY_SUMMARY);
      setPagination(result.pagination || EMPTY_PAGINATION);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Data penerimaan gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { void reload(); }, [reload]);

  const updateFilters = (update: (current: ReceiptFilters) => ReceiptFilters) => {
    setFilters(update);
    setPage(1);
  };

  return { filters, setFilters: updateFilters, page, setPage, rows, summary, pagination, loading, error, reload };
}
