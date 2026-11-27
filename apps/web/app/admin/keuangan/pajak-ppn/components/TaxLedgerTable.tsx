//===================================================================
//apps\web\app\admin\keuangan\pajak-ppn\components\TaxLedgerTable.tsx
//===================================================================
"use client";

import { useState } from "react";
import { CircleDollarSign, FileText, Eye } from "lucide-react";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import StatusPill from "@/components/ui/common/StatusPill";
import ActionButton from "@/components/ui/buttons/ActionButton";
import type { TaxObligation } from "../types/tax-ledger.types";
import { formatTaxDate, formatTaxMoney, statusLabel } from "../utils/tax-ledger.utils";

const PAGE_SIZE = 50;

export default function TaxLedgerTable({ rows, loading, onDetail, onPay, onInvoice }: {
  rows: TaxObligation[];
  loading: boolean;
  onDetail: (row: TaxObligation) => void;
  onPay: (row: TaxObligation) => void;
  onInvoice: (row: TaxObligation) => void;
}) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const columns: DataTableColumn<TaxObligation>[] = [
    { key: "no", label: "No.", width: 52, align: "center", render: (_row, index) => (page - 1) * PAGE_SIZE + index + 1 },
    { key: "actions", label: "", width: 48, align: "center", render: (row) => <RowActionMenu actions={[
      { label: "Lihat detail", icon: <Eye size={16} />, onClick: () => onDetail(row) },
      ...(Number(row.outstanding) > 0 ? [{ label: "Catat setoran", icon: <CircleDollarSign size={16} />, onClick: () => onPay(row) }] : []),
    ]} /> },
    { key: "invoice_no", label: "Invoice & Wajib Pajak", width: 245, render: (row) => <div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="font-semibold text-[var(--fg)]">{row.invoice_no}</p><p className="mt-1 text-xs text-[var(--text-soft)]">{row.payer_name || "Nama belum tercatat"}</p><p className="text-[10px] text-[var(--text-soft)]">{row.payer_email || "Email belum tercatat"}</p></div><button type="button" title={row.invoice_available ? "Buka invoice PDF di tab baru" : "Arsip invoice belum tersedia"} aria-label={`Buka invoice ${row.invoice_no} di tab baru`} disabled={!row.invoice_available} onClick={() => onInvoice(row)} className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-soft)] text-[var(--brand-primary)] transition hover:bg-[var(--brand-primary-soft)] disabled:cursor-not-allowed disabled:opacity-35"><FileText size={15} /></button></div> },
    { key: "tax_name", label: "Jenis Pajak", width: 135, render: (row) => <div><p className="font-semibold text-[var(--fg)]">{row.tax_name}</p><p className="mt-1 text-xs text-[var(--text-soft)]">{row.tax_code} · {Number(row.tax_rate).toLocaleString("id-ID")}%</p></div> },
    { key: "source_type", label: "Asal", width: 120, align: "center", render: (row) => <span className="whitespace-nowrap rounded-full bg-[var(--surface-soft)] px-2.5 py-1 text-[10px] font-semibold text-[var(--text-soft)]">{row.source_type === "TENANT_ONBOARDING" ? "Tenant" : "Company"}</span> },
    { key: "period_start", label: "Masa Pajak", width: 110, align: "center", render: (row) => <span className="whitespace-nowrap text-sm text-[var(--fg)]">{new Date(row.period_start).toLocaleDateString("id-ID", { month: "long", year: "numeric", timeZone: "UTC" })}</span> },
    { key: "tax_base", label: "Dasar Pengenaan", width: 150, align: "right", render: (row) => <span className="whitespace-nowrap text-sm tabular-nums text-[var(--fg)]">{formatTaxMoney(row.tax_base)}</span> },
    { key: "amount", label: "PPN Terutang", width: 145, align: "right", render: (row) => <span className="whitespace-nowrap text-sm font-semibold tabular-nums text-[var(--fg)]">{formatTaxMoney(row.amount)}</span> },
    { key: "settlement", label: "Disetor / Sisa", width: 175, align: "right", render: (row) => <div><p className="whitespace-nowrap text-sm font-semibold tabular-nums text-[var(--fg)]">{formatTaxMoney(row.amount_paid)}</p><p className="mt-1 whitespace-nowrap text-xs tabular-nums text-[var(--text-soft)]">Sisa {formatTaxMoney(row.outstanding)}</p></div> },
    { key: "status", label: "Status", width: 125, align: "center", render: (row) => <StatusPill status={row.status === "SETTLED" ? "success" : row.status === "PARTIAL" ? "warning" : "neutral"} label={statusLabel(row.status)} size="xs" variant="soft" /> },
    { key: "invoice_paid_at", label: "Tanggal Dibayar", width: 125, align: "center", render: (row) => <span className="whitespace-nowrap text-xs text-[var(--text-soft)]">{formatTaxDate(row.invoice_paid_at)}</span> },
  ];
  const first = rows.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
  const last = Math.min(currentPage * PAGE_SIZE, rows.length);
  return <DataTable columns={columns} data={visible} loading={loading} getRowKey={(row) => row.id} minWidth={1400} emptyText="Belum ada kewajiban PPN dari invoice onboarding yang dibayar."
    footer={rows.length > PAGE_SIZE ? <tr><td colSpan={columns.length} className="border-t border-[var(--border-soft)] px-4 py-3"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs text-[var(--text-soft)]">Menampilkan <strong className="text-[var(--fg)]">{first}–{last}</strong> dari <strong className="text-[var(--fg)]">{rows.length}</strong> catatan PPN</p><div className="flex items-center justify-end gap-2"><ActionButton variant="outline" size="xs" aria-label="Halaman sebelumnya" disabled={currentPage <= 1} onClick={() => setPage(Math.max(1, currentPage - 1))}>‹</ActionButton><span className="min-w-16 text-center text-xs">{currentPage} / {pageCount}</span><ActionButton variant="outline" size="xs" aria-label="Halaman berikutnya" disabled={currentPage >= pageCount} onClick={() => setPage(Math.min(pageCount, currentPage + 1))}>›</ActionButton></div></div></td></tr> : undefined}
  />;
}
