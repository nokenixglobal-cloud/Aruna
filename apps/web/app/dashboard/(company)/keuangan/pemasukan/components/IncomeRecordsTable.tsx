"use client";

import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import IncomeSourcePill from "./IncomeSourcePill";
import type { IncomeRecord } from "../types/income";
import { incomeAmount, incomeDateLabel } from "../utils/income-format";

const columns: DataTableColumn<IncomeRecord>[] = [
  {
    key: "income_date",
    label: "Tanggal",
    width: 120,
    cellClassName: "whitespace-nowrap text-xs",
    render: (row) => incomeDateLabel(row.income_date),
  },
  {
    key: "source_kind",
    label: "Sumber",
    width: 145,
    render: (row) => <IncomeSourcePill source={row.source_kind} />,
  },
  {
    key: "type_name",
    label: "Jenis / Keterangan",
    render: (row) => (
      <div className="min-w-40">
        <p className="font-semibold text-[var(--fg)]">{row.type_name || "Pemasukan"}</p>
        <p className="mt-0.5 text-[10px] font-medium text-[var(--primary)]">{row.category_name || row.source_label}</p>
        <p className="mt-0.5 max-w-[360px] truncate text-[10px] text-[var(--text-soft)]" title={row.description || undefined}>
          {row.description || row.reference_no || "Tanpa keterangan"}
        </p>
      </div>
    ),
  },
  {
    key: "company_unit_name",
    label: "Penempatan",
    width: 170,
    cellClassName: "text-xs",
    render: (row) => row.company_unit_name || "Kantor Pusat",
  },
  {
    key: "account_name",
    label: "Akun Kas/Rekening",
    width: 170,
    cellClassName: "text-xs",
    render: (row) => row.account_name || "—",
  },
  {
    key: "payment_method",
    label: "Metode",
    width: 120,
    cellClassName: "text-xs",
    render: (row) => row.payment_method || "—",
  },
  {
    key: "amount",
    label: "Nominal",
    width: 150,
    align: "right",
    cellClassName: "whitespace-nowrap font-semibold text-[var(--primary)]",
    render: (row) => incomeAmount(row.amount),
  },
];

export default function IncomeRecordsTable({
  records,
  loading = false,
}: {
  records: IncomeRecord[];
  loading?: boolean;
}) {
  return (
    <DataTable
      columns={columns}
      data={records}
      loading={loading}
      getRowKey={(row) => row.id}
      minWidth={980}
      emptyText="Belum ada transaksi pemasukan"
      headerVariant="theme"
    />
  );
}
