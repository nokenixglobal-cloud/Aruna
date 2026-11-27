"use client";

import { useCallback, useEffect, useState } from "react";
import { createSellerPayment, getPendingSellerPayments, getSellerPaymentDetail, getSellerPaymentHistory } from "../services/seller-payments.service";
import type { PageInfo, SellerAllocation, SellerPaymentFilters, SellerPaymentRow, SellerPaymentsSummary, SellerType, SettlementRow, SystemPayoutAccount } from "../types/seller-payments.types";

const emptyPage: PageInfo = { page: 1, page_size: 25, total: 0, page_count: 1 };
const emptySummary: SellerPaymentsSummary = { seller_count: 0, payable_total: 0, order_count: 0, missing_bank_count: 0 };
export function useSellerPayments() {
  const [filters, setFilters] = useState<SellerPaymentFilters>({ search: "" });
  const [page, setPage] = useState(1);
  const [historyPage, setHistoryPage] = useState(1);
  const [rows, setRows] = useState<SellerPaymentRow[]>([]);
  const [history, setHistory] = useState<SettlementRow[]>([]);
  const [summary, setSummary] = useState(emptySummary);
  const [historySummary, setHistorySummary] = useState({ settlement_count: 0, settled_total: 0 });
  const [pagination, setPagination] = useState(emptyPage);
  const [historyPagination, setHistoryPagination] = useState(emptyPage);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<SellerPaymentRow | null>(null);
  const [allocations, setAllocations] = useState<SellerAllocation[]>([]);
  const [accounts, setAccounts] = useState<SystemPayoutAccount[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState("");

  const reload = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [pending, paid] = await Promise.all([getPendingSellerPayments(filters, page), getSellerPaymentHistory(filters, historyPage)]);
      setRows(pending.data ?? []); setSummary(pending.summary ?? emptySummary); setPagination(pending.pagination ?? emptyPage);
      setHistory(paid.data ?? []); setHistorySummary(paid.summary ?? { settlement_count: 0, settled_total: 0 }); setHistoryPagination(paid.pagination ?? emptyPage);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Data pembayaran penjual gagal dimuat."); }
    finally { setLoading(false); }
  }, [filters, page, historyPage]);
  useEffect(() => { void reload(); }, [reload]);

  const setSearch = (search: string) => { setFilters({ search }); setPage(1); setHistoryPage(1); };
  const openDetail = async (row: SellerPaymentRow) => {
    setSelected(row); setActionError(""); setDetailLoading(true);
    try { const detail = await getSellerPaymentDetail(row.seller_type, row.seller_id, row.period_start); setSelected({ ...row, ...detail.seller }); setAllocations(detail.data ?? []); setAccounts(detail.accounts ?? []); }
    catch (cause) { setActionError(cause instanceof Error ? cause.message : "Rincian kewajiban gagal dimuat."); setAllocations([]); }
    finally { setDetailLoading(false); }
  };
  const closeDetail = () => { setSelected(null); setAllocations([]); setAccounts([]); setActionError(""); };
  const settle = async (input: { seller_type: SellerType; seller_id: string; period_start: string; cash_account_id: string }) => {
    setActionLoading(true); setActionError(""); setSuccess("");
    try { const result = await createSellerPayment(input); setSuccess(`Pembayaran ${result.data.settlement_no} berhasil dicatat.`); closeDetail(); await reload(); return true; }
    catch (cause) { setActionError(cause instanceof Error ? cause.message : "Pembayaran penjual gagal dicatat."); return false; }
    finally { setActionLoading(false); }
  };
  return { filters, setSearch, page, setPage, historyPage, setHistoryPage, rows, history, summary, historySummary, pagination, historyPagination, loading, error, reload, selected, allocations, accounts, detailLoading, actionLoading, actionError, setActionError, success, openDetail, closeDetail, settle };
}
