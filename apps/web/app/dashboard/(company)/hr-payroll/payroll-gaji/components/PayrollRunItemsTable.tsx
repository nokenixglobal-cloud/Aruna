'use client';

import DataTable, { type DataTableColumn } from '@/components/ui/forms/DataTable';
import type { PayrollRunItem } from '../types/payroll';
import { formatRupiah } from '../utils/payroll';

type Props = { items: PayrollRunItem[]; onSelect: (item: PayrollRunItem) => void };

function formatOvertimeHours(minutes: number) {
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(minutes / 60);
}

export function PayrollRunItemsTable({ items, onSelect }: Props) {
  const columns: DataTableColumn<PayrollRunItem>[] = [
    { key: 'number', label: 'No', width: 48, align: 'center', render: (_row, index) => index + 1 },
    { key: 'employee_name', label: 'Karyawan', width: '22%', render: (row) => <span className="font-semibold text-[var(--fg)]">{row.employee_name}</span> },
    { key: 'jabatan_name', label: 'Jabatan', width: '17%' },
    { key: 'base_salary', label: 'Gaji Pokok', width: 125, align: 'right', render: (row) => formatRupiah(row.base_salary) },
    { key: 'attendance_amount', label: 'Kehadiran (Hari)', width: 155, align: 'right', render: (row) => <span className="whitespace-nowrap tabular-nums">{row.attendance_days} <span className="px-1 text-[var(--text-soft)]">|</span> {formatRupiah(row.attendance_amount)}</span> },
    { key: 'overtime_amount', label: 'Lembur (Jam)', width: 155, align: 'right', render: (row) => <span className="whitespace-nowrap tabular-nums">{formatOvertimeHours(row.approved_overtime_minutes)} <span className="px-1 text-[var(--text-soft)]">|</span> {formatRupiah(row.overtime_amount)}</span> },
    { key: 'gross_amount', label: 'Bruto', width: 155, align: 'right', headerClassName: 'pr-6', cellClassName: 'pr-6', render: (row) => <span className="font-bold tabular-nums">{formatRupiah(row.gross_amount)}</span> },
  ];

  return <DataTable columns={columns} data={items} getRowKey={(row) => row.id} onRowClick={onSelect} emptyText="Draft belum memiliki karyawan." minWidth={900} headerVariant="theme" />;
}
