"use client";

import { useMemo, useState } from "react";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import StatusPill from "@/components/ui/common/StatusPill";
import ActionButton from "@/components/ui/buttons/ActionButton";
import type { BillingInvoice } from "../types/subscription-billing.types";
import { formatBillingDate, formatBillingNumber, invoiceSourceLabel, invoiceStatusLabel } from "../utils/subscription-billing.format";

const PAGE_SIZE = 50;

export default function InvoiceTable({ rows, loading, onInvoice }: {
  rows: BillingInvoice[];
  loading: boolean;
  onInvoice: (row: BillingInvoice) => void;
}) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = useMemo(() => rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE), [rows, currentPage]);
  const columns: DataTableColumn<BillingInvoice>[] = [
    { key: "no", label: "No.", width: 54, align: "center", render: (_row, index) => (currentPage - 1) * PAGE_SIZE + index + 1 },
    { key: "invoice_no", label: "Invoice & Pelanggan", width: 245, render: (row) => <div className="min-w-0"><p className="font-semibold text-[var(--fg)]">{row.invoice_no}</p><p className="mt-1 truncate text-xs text-[var(--text-soft)]">{row.payer_name || "Nama belum tercatat"}</p><p className="truncate text-[10px] text-[var(--text-soft)]">{row.payer_email || "Email belum tercatat"}</p></div> },
    { key: "source_type", label: "Jenis Tagihan", width: 155, render: (row) => <span className="text-xs font-medium text-[var(--fg)]">{invoiceSourceLabel(row.source_type)}</span> },
    { key: "created_at", label: "Dibuat", width: 112, align: "center", render: (row) => <span className="whitespace-nowrap text-xs text-[var(--text-soft)]">{formatBillingDate(row.created_at)}</span> },
    { key: "payment_deadline_at", label: "Jatuh Tempo", width: 112, align: "center", render: (row) => <span className="whitespace-nowrap text-xs text-[var(--text-soft)]">{formatBillingDate(row.payment_deadline_at)}</span> },
    { key: "amount", label: "Tagihan (Rp)", width: 145, align: "right", render: (row) => <span className="whitespace-nowrap text-sm font-semibold tabular-nums text-[var(--fg)]">{formatBillingNumber(row.amount)}</span> },
    { key: "billing_status", label: "Status", width: 142, align: "center", render: (row) => <StatusPill status={row.billing_status === "PAID" ? "success" : row.billing_status === "OVERDUE" || row.billing_status === "FAILED" ? "danger" : row.billing_status === "UNPAID" ? "warning" : "neutral"} label={invoiceStatusLabel(row.billing_status)} size="xs" variant="soft" /> },
    { key: "paid_at", label: "Dibayar", width: 112, align: "center", render: (row) => <span className="whitespace-nowrap text-xs text-[var(--text-soft)]">{formatBillingDate(row.paid_at)}</span> },
  ];
  const first = rows.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
  const last = Math.min(currentPage * PAGE_SIZE, rows.length);
  return <DataTable columns={columns} data={visible} loading={loading} getRowKey={(row) => row.id} onRowClick={(row) => { if (row.invoice_available) onInvoice(row); }} rowClassName="focus-visible:bg-[var(--surface-soft)]/50" minWidth={1140} emptyText="Belum ada invoice yang tercatat."
    footer={rows.length > PAGE_SIZE ? <tr><td colSpan={columns.length} className="border-t border-[var(--border-soft)] px-4 py-3"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs text-[var(--text-soft)]">Menampilkan <strong className="text-[var(--fg)]">{first}–{last}</strong> dari <strong className="text-[var(--fg)]">{rows.length}</strong> invoice</p><div className="flex items-center justify-end gap-2"><ActionButton variant="outline" size="xs" aria-label="Halaman sebelumnya" disabled={currentPage <= 1} onClick={() => setPage(Math.max(1, currentPage - 1))}>‹</ActionButton><span className="min-w-16 text-center text-xs">{currentPage} / {pageCount}</span><ActionButton variant="outline" size="xs" aria-label="Halaman berikutnya" disabled={currentPage >= pageCount} onClick={() => setPage(Math.min(pageCount, currentPage + 1))}>›</ActionButton></div></div></td></tr> : undefined}
  />;
}
