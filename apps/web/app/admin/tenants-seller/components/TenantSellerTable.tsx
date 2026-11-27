//==================================================================
//apps\web\app\admin\tenants-seller\components\TenantSellerTable.tsx
//==================================================================
"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, Power, Trash2 } from "lucide-react";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import StatusPill from "@/components/ui/common/StatusPill";
import ActionButton from "@/components/ui/buttons/ActionButton";
import type { TenantSeller } from "../types/tenant-seller.types";
import { isTenantActive } from "../hooks/useTenantSellers";
import { formatTenantAmount, formatTenantDate, getTenantBillingCycleLabel } from "../utils/tenant-seller-format";

const PAGE_SIZE = 50;

type Props = {
  data: TenantSeller[];
  onDetail: (tenant: TenantSeller) => void;
  onToggle: (tenant: TenantSeller) => void;
  onDelete: (tenant: TenantSeller) => void;
};

export default function TenantSellerTable({ data, onDetail, onToggle, onDelete }: Props) {
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [data]);

  const pageCount = Math.max(1, Math.ceil(data.length / PAGE_SIZE));
  const pageData = data.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const firstItem = data.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastItem = Math.min(page * PAGE_SIZE, data.length);

  const columns: DataTableColumn<TenantSeller>[] = [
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
            { label: "Detail Tenant", icon: <Eye size={16} />, onClick: () => onDetail(row) },
            {
              label: isTenantActive(row) ? "Nonaktifkan Tenant" : "Aktifkan Tenant",
              icon: <Power size={16} />,
              onClick: () => onToggle(row),
            },
            ...(row.can_delete_permanently
              ? [{ label: "Hapus Permanen", icon: <Trash2 size={16} />, danger: true, onClick: () => onDelete(row) }]
              : []),
          ]}
        />
      ),
    },
    {
      key: "nama",
      label: "Nama Tenant",
      width: 220,
      render: (row) => (
        <div>
          <div className="font-semibold text-slate-800 dark:text-slate-100">{row.nama || "—"}</div>
          {row.no_hp && <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{row.no_hp}</div>}
        </div>
      ),
    },
    {
      key: "bidang_nama",
      label: "Bidang Usaha",
      width: 190,
      render: (row) => row.bidang_nama && row.bidang_nama !== "-" ? (
        <span className="inline-flex rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
          {row.bidang_nama}
        </span>
      ) : <span className="text-sm text-[var(--text-soft)]">Belum dipilih</span>,
    },
    {
      key: "wilayah",
      label: "Wilayah",
      width: 200,
      render: (row) => (
        <div>
          <div className="text-slate-700 dark:text-slate-300">{row.kabupaten || "Wilayah belum diisi"}</div>
          {row.provinsi && <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{row.provinsi}</div>}
        </div>
      ),
    },
    {
      key: "subscription_plan",
      label: "Paket & Biaya",
      width: 170,
      render: (row) => (
        <div>
          <div className="whitespace-nowrap text-sm font-semibold text-slate-700 dark:text-slate-300">
            {getTenantBillingCycleLabel(row.subscription_billing_cycle)}
          </div>
          <div className="mt-1 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
            {formatTenantAmount(row.subscription_amount)}
          </div>
        </div>
      ),
    },
    {
      key: "subscription_started_at",
      label: "Aktif Sejak",
      width: 145,
      render: (row) => (
        <span className="whitespace-nowrap text-sm text-slate-700 dark:text-slate-300">
          {formatTenantDate(row.subscription_started_at)}
        </span>
      ),
    },
    {
      key: "payment_due_at",
      label: "Jatuh Tempo",
      width: 145,
      render: (row) => (
        <span className="whitespace-nowrap text-sm text-slate-700 dark:text-slate-300">
          {formatTenantDate(row.payment_due_at)}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      width: 120,
      align: "center",
      render: (row) => <StatusPill status={isTenantActive(row) ? "active" : "inactive"} />,
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={pageData}
      getRowKey={(row) => row.id}
      minWidth={1120}
      emptyText="Tidak ada tenant pada halaman ini."
      footer={data.length > PAGE_SIZE ? (
        <tr>
          <td colSpan={columns.length} className="border-t border-[var(--border-soft)] px-4 py-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[var(--text-soft)]">
                Menampilkan <span className="font-semibold text-[var(--fg)]">{firstItem}–{lastItem}</span> dari{" "}
                <span className="font-semibold text-[var(--fg)]">{data.length}</span> tenant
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
