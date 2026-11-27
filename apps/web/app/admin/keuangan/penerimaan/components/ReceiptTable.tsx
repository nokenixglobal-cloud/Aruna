"use client";

import { useMemo } from "react";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import ActionButton from "@/components/ui/buttons/ActionButton";
import type { ReceiptPagination, SystemReceipt } from "../types/receipt.types";
import { formatReceiptDate, formatReceiptNumber, receiptReference, receiptSourceLabel } from "../utils/receipt.format";

export default function ReceiptTable({ rows, loading, pagination, onInvoice, onPageChange }: {
  rows: SystemReceipt[];
  loading: boolean;
  pagination: ReceiptPagination;
  onInvoice: (row: SystemReceipt) => void;
  onPageChange: (page: number) => void;
}) {
  const columns: DataTableColumn<SystemReceipt>[] = useMemo(() => [
    { key: "no", label: "No.", width: 54, align: "center", render: (_row, index) => (pagination.page - 1) * pagination.page_size + index + 1 },
    { key: "posting_date", label: "Tanggal", width: 112, align: "center", render: (row) => <span className="whitespace-nowrap text-xs text-[var(--text-soft)]">{formatReceiptDate(row.posting_date || row.created_at)}</span> },
    { key: "payer_name", label: "Penerima & Keterangan", width: 245, render: (row) => <div className="min-w-0"><p className="truncate font-semibold text-[var(--fg)]">{row.payer_name || "Pembayaran pelanggan"}</p><p className="mt-1 line-clamp-2 text-xs text-[var(--text-soft)]">{row.description || receiptSourceLabel(row.invoice_source_type || row.source_type)}</p><p className="truncate text-[10px] text-[var(--text-soft)]">{row.payer_email || row.source_reference || "—"}</p></div> },
    { key: "source_type", label: "Sumber", width: 155, render: (row) => <span className="text-xs font-medium text-[var(--fg)]">{receiptSourceLabel(row.invoice_source_type || row.source_type)}</span> },
    { key: "source_reference", label: "Referensi", width: 170, render: (row) => <span className="break-all text-xs text-[var(--text-soft)]">{receiptReference(row)}</span> },
    { key: "account_name", label: "Kas / Bank", width: 170, render: (row) => <div><p className="text-xs font-semibold text-[var(--fg)]">{row.account_name || "Akun belum tercatat"}</p><p className="mt-1 text-[10px] text-[var(--text-soft)]">{row.account_code || row.account_type || "—"}{row.payment_method ? ` · ${row.payment_method === "VA" ? "Virtual Account" : row.payment_method}` : ""}</p></div> },
    { key: "amount", label: "Penerimaan (Rp)", width: 150, align: "right", headerClassName: "pr-6", cellClassName: "pr-6", render: (row) => <span className="whitespace-nowrap text-sm font-bold tabular-nums text-[var(--fg)]">{formatReceiptNumber(row.amount)}</span> },
  ], [pagination.page, pagination.page_size]);

  const first = pagination.total ? (pagination.page - 1) * pagination.page_size + 1 : 0;
  const last = Math.min(pagination.page * pagination.page_size, pagination.total);
  return <DataTable columns={columns} data={rows} loading={loading} getRowKey={(row) => row.id} onRowClick={(row) => { if (row.invoice_available && row.invoice_id) onInvoice(row); }} minWidth={1072} emptyText="Belum ada catatan uang masuk."
    footer={pagination.total > pagination.page_size ? <tr><td colSpan={columns.length} className="border-t border-[var(--border-soft)] px-4 py-3"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs text-[var(--text-soft)]">Menampilkan <strong className="text-[var(--fg)]">{first}–{last}</strong> dari <strong className="text-[var(--fg)]">{pagination.total}</strong> penerimaan</p><div className="flex items-center justify-end gap-2"><ActionButton variant="outline" size="xs" aria-label="Halaman sebelumnya" disabled={pagination.page <= 1 || loading} onClick={() => onPageChange(Math.max(1, pagination.page - 1))}>‹</ActionButton><span className="min-w-16 text-center text-xs">{pagination.page} / {pagination.page_count}</span><ActionButton variant="outline" size="xs" aria-label="Halaman berikutnya" disabled={pagination.page >= pagination.page_count || loading} onClick={() => onPageChange(Math.min(pagination.page_count, pagination.page + 1))}>›</ActionButton></div></div></td></tr> : undefined}
  />;
}
