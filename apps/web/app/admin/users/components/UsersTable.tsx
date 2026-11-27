"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, Power } from "lucide-react";

import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import StatusPill from "@/components/ui/common/StatusPill";
import ActionButton from "@/components/ui/buttons/ActionButton";
import type { UserRow } from "../types/users.types";

const PAGE_SIZE = 50;

interface UsersTableProps {
  data: UserRow[];
  onDetail: (id: string) => void;
  onToggle: (id: string, active: boolean) => void;
}

export default function UsersTable({ data, onDetail, onToggle }: UsersTableProps) {
  const [page, setPage] = useState(1);

  useEffect(() => setPage(1), [data]);

  const pageCount = Math.max(1, Math.ceil(data.length / PAGE_SIZE));
  const pageData = data.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const firstItem = data.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastItem = Math.min(page * PAGE_SIZE, data.length);

  const columns: DataTableColumn<UserRow>[] = [
    {
      key: "no",
      label: "No.",
      width: 64,
      align: "center",
      render: (_row, index) => (page - 1) * PAGE_SIZE + index + 1,
    },
    {
      key: "aksi",
      label: "",
      width: 48,
      align: "center",
      render: (row) => (
        <RowActionMenu
          actions={[
            { label: "Detail User", icon: <Eye size={16} />, onClick: () => onDetail(row.id) },
            ...(row.can_toggle_status ? [{
              label: row.status_aktif === 1 ? "Nonaktifkan User" : "Aktifkan User",
              icon: <Power size={16} />,
              onClick: () => onToggle(row.id, row.status_aktif === 1),
            }] : []),
          ]}
        />
      ),
    },
    {
      key: "nama",
      label: "Nama User",
      width: 230,
      render: (row) => (
        <div>
          <div className="font-semibold text-slate-800 dark:text-slate-100">{row.nama || "—"}</div>
          {row.no_hp && <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{row.no_hp}</div>}
        </div>
      ),
    },
    {
      key: "email",
      label: "Email",
      width: 240,
      render: (row) => <span className="text-slate-700 dark:text-slate-300">{row.email || "—"}</span>,
    },
    {
      key: "role",
      label: "Role",
      width: 170,
      render: (row) => row.role ? (
        <span className="inline-flex rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
          {row.role.toUpperCase()}
        </span>
      ) : "—",
    },
    {
      key: "wilayah",
      label: "Wilayah",
      width: 210,
      render: (row) => (
        <div>
          <div className="text-slate-700 dark:text-slate-300">{row.kabupaten || "Wilayah belum diisi"}</div>
          {row.provinsi && <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{row.provinsi}</div>}
        </div>
      ),
    },
    {
      key: "status_aktif",
      label: "Status",
      width: 120,
      align: "center",
      render: (row) => <StatusPill status={row.status_aktif === 1 ? "active" : "inactive"} />,
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={pageData}
      getRowKey={(row) => row.id}
      minWidth={1080}
      emptyText="Tidak ada pengguna pada halaman ini."
      footer={data.length > PAGE_SIZE ? (
        <tr>
          <td colSpan={columns.length} className="border-t border-[var(--border-soft)] px-4 py-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[var(--text-soft)]">
                Menampilkan <span className="font-semibold text-[var(--fg)]">{firstItem}–{lastItem}</span> dari{" "}
                <span className="font-semibold text-[var(--fg)]">{data.length}</span> pengguna
              </p>
              <div className="flex items-center justify-end gap-2">
                <ActionButton
                  variant="outline"
                  size="xs"
                  aria-label="Halaman sebelumnya"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  className="!h-8 !min-h-8 !w-8 !min-w-8 !p-0"
                ><ChevronLeft size={16} /></ActionButton>
                <span className="min-w-20 text-center text-xs font-medium text-[var(--fg)]">{page} / {pageCount}</span>
                <ActionButton
                  variant="outline"
                  size="xs"
                  aria-label="Halaman berikutnya"
                  disabled={page >= pageCount}
                  onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
                  className="!h-8 !min-h-8 !w-8 !min-w-8 !p-0"
                ><ChevronRight size={16} /></ActionButton>
              </div>
            </div>
          </td>
        </tr>
      ) : undefined}
    />
  );
}
