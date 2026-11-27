//===========================================================
//apps\web\app\admin\unit-usaha\components\UnitUsahaTable.tsx
//===========================================================
"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, Power, Trash2 } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import StatusPill from "@/components/ui/common/StatusPill";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import type { UnitUsaha } from "../types/unit-usaha.types";
import { formatUnitAmount, formatUnitDate, getUnitBillingCycleLabel } from "../unit-usaha-format";

const PAGE_SIZE = 50;

interface Props {
  data: UnitUsaha[];
  onDetail: (unit: UnitUsaha) => void;
  onToggle: (unit: UnitUsaha) => void;
  onDelete: (unit: UnitUsaha) => void;
}

export default function UnitUsahaTable({ data, onDetail, onToggle, onDelete }: Props) {
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [data]);

  const pageCount = Math.max(1, Math.ceil(data.length / PAGE_SIZE));
  const pageData = data.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const first = data.length ? (page - 1) * PAGE_SIZE + 1 : 0;
  const last = Math.min(page * PAGE_SIZE, data.length);

  const columns: DataTableColumn<UnitUsaha>[] = [
    {
      key: "no",
      label: "No.",
      width: 58,
      align: "center",
      render: (_row, index) => (page - 1) * PAGE_SIZE + index + 1,
    },
    {
      key: "aksi",
      label: "",
      width: 48,
      align: "center",
      render: (row) => (
        <RowActionMenu actions={[
          { label: "Detail Unit Usaha", icon: <Eye size={16} />, onClick: () => onDetail(row) },
          ...(row.status !== "pending" && row.company_is_active ? [{
            label: row.unit_is_active ? "Nonaktifkan Unit" : "Aktifkan Unit",
            icon: <Power size={16} />,
            onClick: () => onToggle(row),
          }] : []),
          ...(row.deletion_eligible ? [{
            label: "Hapus Permanen",
            icon: <Trash2 size={16} />,
            danger: true,
            onClick: () => onDelete(row),
          }] : []),
        ]} />
      ),
    },
    {
      key: "unit",
      label: "Unit Usaha",
      width: 245,
      render: (row) => (
        <div className="min-w-0">
          <p className="font-semibold text-slate-800 dark:text-slate-100">{row.nama_unit || "—"}</p>
          <p className="mt-1 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">{row.nama_perusahaan || "Company belum tercatat"}</p>
        </div>
      ),
    },
    {
      key: "paket",
      label: "Paket & Biaya",
      width: 190,
      render: (row) => (
        <div>
          <p className="whitespace-nowrap text-sm font-semibold text-[var(--fg)]">{getUnitBillingCycleLabel(row.subscription_billing_cycle)}</p>
          <p className="mt-1 whitespace-nowrap text-xs text-[var(--text-soft)]">{formatUnitAmount(row.subscription_amount)}</p>
          {row.amount_from_current_price && <p className="mt-0.5 text-[10px] text-amber-700 dark:text-amber-300">Harga master saat ini</p>}
        </div>
      ),
    },
    {
      key: "aktif_sejak",
      label: "Aktif Sejak",
      width: 145,
      render: (row) => <span className="whitespace-nowrap text-sm text-[var(--fg)]">{formatUnitDate(row.subscription_started_at)}</span>,
    },
    {
      key: "jatuh_tempo",
      label: "Jatuh Tempo",
      width: 145,
      render: (row) => <span className="whitespace-nowrap text-sm text-[var(--fg)]">{formatUnitDate(row.payment_due_at)}</span>,
    },
    {
      key: "status",
      label: "Status",
      width: 128,
      align: "center",
      render: (row) => (
        <div className="flex flex-col items-center gap-1">
          <StatusPill status={row.status} />
          {!row.company_is_active && <span className="text-[10px] text-[var(--text-soft)]">Company nonaktif</span>}
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={pageData}
      getRowKey={(row) => row.id}
      minWidth={920}
      emptyText="Tidak ada unit usaha pada halaman ini."
      footer={data.length > PAGE_SIZE ? (
        <tr>
          <td colSpan={columns.length} className="border-t border-[var(--border-soft)] px-4 py-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[var(--text-soft)]">Menampilkan <strong className="text-[var(--fg)]">{first}–{last}</strong> dari <strong className="text-[var(--fg)]">{data.length}</strong> unit usaha</p>
              <div className="flex items-center justify-end gap-2">
                <ActionButton variant="outline" size="xs" aria-label="Halaman sebelumnya" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="!h-8 !min-h-8 !w-8 !min-w-8 !p-0"><ChevronLeft size={16} /></ActionButton>
                <span className="min-w-20 text-center text-xs font-medium text-[var(--fg)]">{page} / {pageCount}</span>
                <ActionButton variant="outline" size="xs" aria-label="Halaman berikutnya" disabled={page >= pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))} className="!h-8 !min-h-8 !w-8 !min-w-8 !p-0"><ChevronRight size={16} /></ActionButton>
              </div>
            </div>
          </td>
        </tr>
      ) : undefined}
    />
  );
}
