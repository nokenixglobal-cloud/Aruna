"use client";

import { useMemo, useState } from "react";
import { Building2, Store } from "lucide-react";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import StatusPill from "@/components/ui/common/StatusPill";
import ActionButton from "@/components/ui/buttons/ActionButton";
import type { BillingSubscription } from "../types/subscription-billing.types";
import { billingCycleLabel, formatBillingDate, formatBillingMoney, subscriptionStatusLabel, subscriptionTypeLabel } from "../utils/subscription-billing.format";

const PAGE_SIZE = 50;

export default function SubscriptionTable({ rows, loading }: { rows: BillingSubscription[]; loading: boolean }) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = useMemo(() => rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE), [rows, currentPage]);
  const columns: DataTableColumn<BillingSubscription>[] = [
    { key: "no", label: "No.", width: 54, align: "center", render: (_row, index) => (currentPage - 1) * PAGE_SIZE + index + 1 },
    { key: "entity_type", label: "Jenis", width: 115, align: "center", render: (row) => <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--fg)]">{row.entity_type === "TENANT" ? <Store size={14} className="text-[var(--primary)]" /> : <Building2 size={14} className="text-[var(--primary)]" />}{subscriptionTypeLabel(row.entity_type)}</span> },
    { key: "customer_name", label: "Pelanggan & Paket", width: 240, render: (row) => <div><p className="font-semibold text-[var(--fg)]">{row.customer_name || "Nama belum tercatat"}</p><p className="mt-1 text-xs text-[var(--text-soft)]">{row.item_name || "Paket belum tercatat"}</p>{row.parent_name && <p className="text-[10px] text-[var(--text-soft)]">{row.parent_name}</p>}</div> },
    { key: "owner_name", label: "Penanggung Jawab", width: 185, render: (row) => <div><p className="text-xs font-medium text-[var(--fg)]">{row.owner_name || "Belum tercatat"}</p><p className="mt-1 truncate text-[10px] text-[var(--text-soft)]">{row.owner_email || "—"}</p></div> },
    { key: "billing_cycle", label: "Periode", width: 105, align: "center", render: (row) => <span className="text-xs text-[var(--fg)]">{billingCycleLabel(row.billing_cycle)}</span> },
    { key: "amount", label: "Biaya Per Periode", width: 150, align: "right", render: (row) => <span className="whitespace-nowrap text-xs font-semibold tabular-nums text-[var(--fg)]">{row.amount == null ? "Belum tercatat" : formatBillingMoney(row.amount)}</span> },
    { key: "started_at", label: "Aktif Sejak", width: 112, align: "center", render: (row) => <span className="whitespace-nowrap text-xs text-[var(--text-soft)]">{formatBillingDate(row.started_at)}</span> },
    { key: "due_at", label: "Jatuh Tempo", width: 112, align: "center", render: (row) => <span className="whitespace-nowrap text-xs text-[var(--text-soft)]">{formatBillingDate(row.due_at)}</span> },
    { key: "billing_status", label: "Status", width: 145, align: "center", render: (row) => <StatusPill status={row.billing_status === "ACTIVE" ? "success" : row.billing_status === "DUE_SOON" ? "warning" : row.billing_status === "OVERDUE" ? "danger" : "neutral"} label={subscriptionStatusLabel(row.billing_status)} size="xs" variant="soft" /> },
  ];
  const first = rows.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
  const last = Math.min(currentPage * PAGE_SIZE, rows.length);
  return <DataTable columns={columns} data={visible} loading={loading} getRowKey={(row) => `${row.entity_type}-${row.subscription_id}`} minWidth={1140} emptyText="Belum ada data langganan." footer={rows.length > PAGE_SIZE ? <tr><td colSpan={columns.length} className="border-t border-[var(--border-soft)] px-4 py-3"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs text-[var(--text-soft)]">Menampilkan <strong className="text-[var(--fg)]">{first}–{last}</strong> dari <strong className="text-[var(--fg)]">{rows.length}</strong> langganan</p><div className="flex items-center justify-end gap-2"><ActionButton variant="outline" size="xs" aria-label="Halaman sebelumnya" disabled={currentPage <= 1} onClick={() => setPage(Math.max(1, currentPage - 1))}>‹</ActionButton><span className="min-w-16 text-center text-xs">{currentPage} / {pageCount}</span><ActionButton variant="outline" size="xs" aria-label="Halaman berikutnya" disabled={currentPage >= pageCount} onClick={() => setPage(Math.min(pageCount, currentPage + 1))}>›</ActionButton></div></div></td></tr> : undefined} />;
}
