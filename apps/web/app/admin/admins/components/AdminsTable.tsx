"use client";

import { useMemo, useState } from "react";
import { KeyRound, Trash2 } from "lucide-react";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import type { SystemAdmin } from "../types/admin.types";
import { formatAdminScope, formatAdminScopeLevel } from "../utils/admin-utils";

type Props = {
  rows: SystemAdmin[];
  loading?: boolean;
  onReset: (row: SystemAdmin) => void;
  onDelete: (row: SystemAdmin) => void;
};

export default function AdminsTable({ rows, loading, onReset, onDelete }: Props) {
  const [page, setPage] = useState(0);
  const pageSize = 50;
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const visibleRows = useMemo(() => rows.slice(page * pageSize, (page + 1) * pageSize), [rows, page]);

  const columns: DataTableColumn<SystemAdmin>[] = [
    { key: "no", label: "No.", width: 58, align: "center", render: (_row, index) => page * pageSize + index + 1 },
    { key: "actions", label: "", width: 48, align: "center", render: (row) => (
      <RowActionMenu actions={[
        { label: "Kirim tautan password", icon: <KeyRound size={15} />, onClick: () => onReset(row) },
        { label: "Nonaktifkan admin", icon: <Trash2 size={15} />, danger: true, onClick: () => onDelete(row) },
      ]} />
    ) },
    { key: "nama", label: "Administrator", width: "21%", render: (row) => <div className="min-w-0"><p className="truncate font-semibold text-[var(--fg)]">{row.nama || "Tanpa nama"}</p><p className="truncate text-xs text-[var(--text-soft)]">{row.email || "—"}</p></div> },
    { key: "role", label: "Role", width: "15%", render: (row) => <span className="rounded-full border border-[var(--brand-primary-soft)] bg-[var(--brand-primary-soft)] px-2.5 py-1 text-[10px] font-bold uppercase text-[var(--brand-primary)]">{String(row.role || "ADMIN").replaceAll("_", " ")}</span> },
    { key: "scope", label: "Cakupan Wilayah", width: "22%", render: (row) => <div><p className="font-medium text-[var(--fg)]">{formatAdminScope(row)}</p><p className="text-xs text-[var(--text-soft)]">{formatAdminScopeLevel(row.admin_scope_level, row.role)}</p></div> },
    { key: "created_by", label: "Dibuat oleh", width: "16%", render: (row) => <div><p className="font-medium text-[var(--fg)]">{row.created_by_name || "Data lama"}</p><p className="text-xs text-[var(--text-soft)]">{row.assigned_at ? new Date(row.assigned_at).toLocaleDateString("id-ID") : "—"}</p></div> },
    { key: "status", label: "Status", width: 110, align: "center", render: (row) => <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${Number(row.status_aktif) === 1 ? "bg-emerald-500/10 text-emerald-600" : "bg-[var(--danger)]/10 text-[var(--danger)]"}`}>{Number(row.status_aktif) === 1 ? "Aktif" : "Nonaktif"}</span> },
  ];

  return <div className="space-y-3">
    <DataTable columns={columns} data={visibleRows} loading={loading} getRowKey={(row) => row.id} minWidth={980} emptyText="Belum ada administrator." />
    {rows.length > pageSize && <div className="flex items-center justify-between text-xs text-[var(--text-soft)]">
      <span>Menampilkan {page * pageSize + 1}–{Math.min((page + 1) * pageSize, rows.length)} dari {rows.length} admin</span>
      <div className="flex gap-2"><button type="button" disabled={page === 0} onClick={() => setPage((value) => Math.max(0, value - 1))} className="rounded-lg border border-[var(--border-soft)] px-3 py-1.5 disabled:opacity-40">‹</button><button type="button" disabled={page + 1 >= pageCount} onClick={() => setPage((value) => Math.min(pageCount - 1, value + 1))} className="rounded-lg border border-[var(--border-soft)] px-3 py-1.5 disabled:opacity-40">›</button></div>
    </div>}
  </div>;
}
