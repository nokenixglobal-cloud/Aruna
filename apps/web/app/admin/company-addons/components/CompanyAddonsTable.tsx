"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, Power, Trash2 } from "lucide-react";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import StatusPill from "@/components/ui/common/StatusPill";
import ActionButton from "@/components/ui/buttons/ActionButton";
import type { CompanyAddon } from "../types/company-addon.types";
import { addonCycleLabel, formatAddonAmount, formatAddonDate } from "../utils/company-addon-format";

const PAGE_SIZE = 50;

export default function CompanyAddonsTable({ data, onDetail, onToggle, onDelete }: {
  data: CompanyAddon[];
  onDetail: (addon: CompanyAddon) => void;
  onToggle: (addon: CompanyAddon) => void;
  onDelete: (addon: CompanyAddon) => void;
}) {
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [data]);
  const pageCount = Math.max(1, Math.ceil(data.length / PAGE_SIZE));
  const rows = data.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const columns: DataTableColumn<CompanyAddon>[] = [
    { key: "no", label: "No.", width: 60, align: "center", render: (_row, index) => (page - 1) * PAGE_SIZE + index + 1 },
    { key: "action", label: "", width: 48, align: "center", render: (row) => <RowActionMenu actions={[
      { label: "Detail Pemasangan", icon: <Eye size={16} />, onClick: () => onDetail(row) },
      ...(row.is_active
        ? [{ label: "Nonaktifkan Add-on", icon: <Power size={16} />, onClick: () => onToggle(row) }]
        : row.company_is_active
          ? [{ label: "Aktifkan Add-on", icon: <Power size={16} />, onClick: () => onToggle(row) }]
          : []),
      ...(row.can_delete_permanently ? [{ label: "Hapus Permanen", icon: <Trash2 size={16} />, danger: true, onClick: () => onDelete(row) }] : []),
    ]} /> },
    { key: "addon", label: "Add-on", width: 230, render: (row) => <div><p className="font-semibold text-[var(--fg)]">{row.addon_name}</p><p className="mt-1 text-xs text-[var(--text-soft)]">{row.addon_code}</p></div> },
    { key: "company_name", label: "Company", width: 230, render: (row) => <div><p className="font-medium text-[var(--fg)]">{row.company_name}</p><p className="mt-1 text-xs text-[var(--text-soft)]">{row.company_type || "Bentuk perusahaan belum tercatat"}{!row.company_is_active && " · Company nonaktif"}</p></div> },
    { key: "plan", label: "Paket & Biaya", width: 185, render: (row) => <div><p className="whitespace-nowrap text-sm font-semibold text-[var(--fg)]">{addonCycleLabel(row.subscription_billing_cycle)}</p><p className="mt-1 whitespace-nowrap text-xs text-[var(--text-soft)]">{formatAddonAmount(row.subscription_amount ?? row.current_master_price)}</p>{row.amount_from_current_price && <p className="mt-0.5 text-[10px] text-amber-700 dark:text-amber-300">Harga master saat ini</p>}</div> },
    { key: "started", label: "Aktif Sejak", width: 140, render: (row) => <span className="whitespace-nowrap text-sm text-[var(--fg)]">{formatAddonDate(row.subscription_started_at)}</span> },
    { key: "due", label: "Jatuh Tempo", width: 140, render: (row) => <span className="whitespace-nowrap text-sm text-[var(--fg)]">{formatAddonDate(row.payment_due_at)}</span> },
    { key: "status", label: "Status", width: 110, align: "center", render: (row) => <StatusPill status={row.is_active ? "active" : "inactive"} /> },
  ];
  const first = data.length ? (page - 1) * PAGE_SIZE + 1 : 0;
  const last = Math.min(page * PAGE_SIZE, data.length);
  return <DataTable columns={columns} data={rows} getRowKey={(row) => row.id} minWidth={1120} emptyText="Belum ada pemasangan Add-on."
    footer={data.length > PAGE_SIZE ? <tr><td colSpan={columns.length} className="border-t border-[var(--border-soft)] px-4 py-3"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs text-[var(--text-soft)]">Menampilkan <strong className="text-[var(--fg)]">{first}–{last}</strong> dari <strong className="text-[var(--fg)]">{data.length}</strong> pemasangan</p><div className="flex items-center justify-end gap-2"><ActionButton variant="outline" size="xs" aria-label="Halaman sebelumnya" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className="!h-8 !min-h-8 !w-8 !min-w-8 !p-0"><ChevronLeft size={16} /></ActionButton><span className="min-w-20 text-center text-xs font-medium text-[var(--fg)]">{page} / {pageCount}</span><ActionButton variant="outline" size="xs" aria-label="Halaman berikutnya" disabled={page >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))} className="!h-8 !min-h-8 !w-8 !min-w-8 !p-0"><ChevronRight size={16} /></ActionButton></div></div></td></tr> : undefined}
  />;
}
