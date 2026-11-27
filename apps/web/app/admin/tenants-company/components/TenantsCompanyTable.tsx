//=====================================================================
//apps\web\app\admin\tenants-company\components\TenantsCompanyTable.tsx
//=====================================================================
"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, Power, Trash2 } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import type { TenantCompany } from "../types/tenantsCompany.types";
import TenantsCompanyStatus from "./TenantsCompanyStatus";
import { formatCompanySubscriptionAmount, formatCompanySubscriptionDate, getCompanyBillingCycleLabel } from "../company-subscription-format";

const PAGE_SIZE = 50;

interface Props {
  data: TenantCompany[];
  onDetail: (company: TenantCompany) => void;
  onToggle: (company: TenantCompany) => void;
  onDelete: (company: TenantCompany) => void;
}

export default function TenantsCompanyTable({
  data,
  onDetail,
  onToggle,
  onDelete,
}: Props) {
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [data]);

  const pageCount = Math.max(1, Math.ceil(data.length / PAGE_SIZE));
  const pageData = data.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const firstItem = data.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastItem = Math.min(page * PAGE_SIZE, data.length);

  const columns: DataTableColumn<TenantCompany>[] = [
    {
      key: "no",
      label: "No.",
      width: 60,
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
            { label: "Detail Company", icon: <Eye size={16} />, onClick: () => onDetail(row) },
            ...(row.status === "Menunggu Approval" ? [] : [{
              label: row.status === "Aktif" ? "Nonaktifkan Company" : "Aktifkan Company",
              icon: <Power size={16} />,
              onClick: () => onToggle(row),
            }]),
            ...(row.status === "Tidak Aktif" ? [{
              label: "Hapus Permanen",
              icon: <Trash2 size={16} />,
              danger: true,
              onClick: () => onDelete(row),
            }] : []),
          ]}
        />
      ),
    },
    {
      key: "nama_perusahaan",
      label: "Company",
      width: 220,
      render: (row) => (
        <div>
          <div className="font-semibold text-slate-800 dark:text-slate-100">{row.nama_perusahaan || "—"}</div>
          {row.alamat_perusahaan && <div className="mt-1 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">{row.alamat_perusahaan}</div>}
        </div>
      ),
    },
    {
      key: "wilayah",
      label: "Kota / Kabupaten",
      width: 180,
      render: (row) => (
        <div>
          <div className="text-slate-700 dark:text-slate-300">{row.kabupaten || "—"}</div>
          {row.provinsi && <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{row.provinsi}</div>}
        </div>
      ),
    },
    {
      key: "subscription_plan",
      label: "Paket & Biaya",
      width: 180,
      render: (row) => (
        <div>
          <p className="whitespace-nowrap text-sm font-semibold text-slate-700 dark:text-slate-300">
            {getCompanyBillingCycleLabel(row.subscription_billing_cycle)}
          </p>
          <p className="mt-1 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
            {formatCompanySubscriptionAmount(row.subscription_amount)}
          </p>
          {row.amount_from_current_price && <p className="mt-0.5 text-[10px] text-amber-700 dark:text-amber-300">Harga master saat ini</p>}
        </div>
      ),
    },
    {
      key: "subscription_started_at",
      label: "Aktif Sejak",
      width: 145,
      render: (row) => <span className="whitespace-nowrap text-sm text-slate-700 dark:text-slate-300">{formatCompanySubscriptionDate(row.subscription_started_at)}</span>,
    },
    {
      key: "payment_due_at",
      label: "Jatuh Tempo",
      width: 145,
      render: (row) => <span className="whitespace-nowrap text-sm text-slate-700 dark:text-slate-300">{formatCompanySubscriptionDate(row.payment_due_at)}</span>,
    },
    {
      key: "status",
      label: "Status",
      width: 165,
      align: "center",
      render: (row) => <TenantsCompanyStatus status={row.status} />,
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={pageData}
      getRowKey={(row) => row.id}
      minWidth={1040}
      emptyText="Tidak ada company pada halaman ini."
      footer={data.length > PAGE_SIZE ? (
        <tr>
          <td colSpan={columns.length} className="border-t border-[var(--border-soft)] px-4 py-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[var(--text-soft)]">
                Menampilkan <span className="font-semibold text-[var(--fg)]">{firstItem}–{lastItem}</span> dari{" "}
                <span className="font-semibold text-[var(--fg)]">{data.length}</span> company
              </p>
              <div className="flex items-center justify-end gap-2">
                <ActionButton variant="outline" size="xs" aria-label="Halaman sebelumnya" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className="!h-8 !min-h-8 !w-8 !min-w-8 !p-0"><ChevronLeft size={16} /></ActionButton>
                <span className="min-w-20 text-center text-xs font-medium text-[var(--fg)]">{page} / {pageCount}</span>
                <ActionButton variant="outline" size="xs" aria-label="Halaman berikutnya" disabled={page >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))} className="!h-8 !min-h-8 !w-8 !min-w-8 !p-0"><ChevronRight size={16} /></ActionButton>
              </div>
            </div>
          </td>
        </tr>
      ) : undefined}
    />
  );
}
