"use client";

import { useMemo } from "react";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import type { LedgerPagination, SystemLedgerEntry } from "../types/cash-ledger.types";
import { cashDirectionLabel, cashSourceLabel, formatCashLedgerDate, formatCashLedgerNumber } from "../utils/cash-ledger.format";

export default function SystemLedgerTable({ rows, loading, pagination, onDetail, onPageChange }: {
  rows: SystemLedgerEntry[];
  loading: boolean;
  pagination: LedgerPagination;
  onDetail: (row: SystemLedgerEntry) => void;
  onPageChange: (page: number) => void;
}) {
  const columns: DataTableColumn<SystemLedgerEntry>[] = useMemo(() => [
    { key: "no", label: "No.", width: 52, align: "center", render: (_row, index) => (pagination.page - 1) * pagination.page_size + index + 1 },
    { key: "posting_date", label: "Tanggal", width: 112, align: "center", render: (row) => <span className="whitespace-nowrap text-xs text-[var(--text-soft)]">{formatCashLedgerDate(row.posting_date || row.created_at)}</span> },
    { key: "account_name", label: "Akun Kas / Bank", width: 180, render: (row) => <div><p className="text-xs font-semibold text-[var(--fg)]">{row.account_name || "Akun tidak ditemukan"}</p><p className="mt-1 text-[10px] text-[var(--text-soft)]">{row.account_code || row.account_type || "—"}</p></div> },
    { key: "source_type", label: "Sumber & Referensi", width: 220, render: (row) => <div><p className="text-xs font-medium text-[var(--fg)]">{cashSourceLabel(row.source_type)}</p><p className="mt-1 break-all text-[10px] text-[var(--text-soft)]">{row.source_reference || "Tanpa referensi"}</p></div> },
    { key: "direction", label: "Arah", width: 125, align: "center", render: (row) => <StatusPill status={row.direction === "IN" ? "success" : "warning"} label={cashDirectionLabel(row.direction)} icon={row.direction === "IN" ? <ArrowDownLeft size={13} /> : <ArrowUpRight size={13} />} size="xs" variant="soft" /> },
    { key: "amount", label: "Nominal (Rp)", width: 155, align: "right", headerClassName: "pr-6", cellClassName: "pr-6", render: (row) => { const amount = Number(row.amount_in || 0) || Number(row.amount_out || 0); return <span className={`whitespace-nowrap text-sm font-bold tabular-nums ${row.direction === "IN" ? "text-emerald-600" : "text-[var(--fg)]"}`}>{row.direction === "IN" ? "+ " : "− "}{formatCashLedgerNumber(amount)}</span>; } },
    { key: "description", label: "Keterangan", width: 250, render: (row) => <span className="line-clamp-2 text-xs text-[var(--text-soft)]">{row.description || "—"}</span> },
  ], [pagination.page, pagination.page_size]);
  const first = pagination.total ? (pagination.page - 1) * pagination.page_size + 1 : 0;
  const last = Math.min(pagination.page * pagination.page_size, pagination.total);
  return <DataTable columns={columns} data={rows} loading={loading} getRowKey={(row) => row.id} onRowClick={onDetail} rowClassName="focus-visible:bg-[var(--surface-soft)]/50" minWidth={1120} emptyText="Belum ada mutasi kas/bank yang tercatat." footer={pagination.total > pagination.page_size ? <tr><td colSpan={columns.length} className="border-t border-[var(--border-soft)] px-4 py-3"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs text-[var(--text-soft)]">Menampilkan <strong className="text-[var(--fg)]">{first}–{last}</strong> dari <strong className="text-[var(--fg)]">{pagination.total}</strong> mutasi</p><div className="flex items-center justify-end gap-2"><ActionButton variant="outline" size="xs" disabled={pagination.page <= 1 || loading} aria-label="Halaman sebelumnya" onClick={() => onPageChange(Math.max(1, pagination.page - 1))}>‹</ActionButton><span className="min-w-16 text-center text-xs">{pagination.page} / {pagination.page_count}</span><ActionButton variant="outline" size="xs" disabled={pagination.page >= pagination.page_count || loading} aria-label="Halaman berikutnya" onClick={() => onPageChange(Math.min(pagination.page_count, pagination.page + 1))}>›</ActionButton></div></div></td></tr> : undefined} />;
}
