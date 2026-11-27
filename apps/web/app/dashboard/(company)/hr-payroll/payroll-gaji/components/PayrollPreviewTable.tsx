'use client';

import DataTable, { type DataTableColumn } from '@/components/ui/forms/DataTable';
import type { PayrollPreviewItem } from '../types/payroll';
import { formatHours, formatRupiah } from '../utils/payroll';

type Props = { items: PayrollPreviewItem[]; loading: boolean };

export function PayrollPreviewTable({ items, loading }: Props) {
  const columns: DataTableColumn<PayrollPreviewItem>[] = [
    { key: 'number', label: 'No', width: 48, align: 'center', render: (_row, index) => index + 1 },
    { key: 'employee_name', label: 'Karyawan', width: '22%', render: (row) => <div><p className="font-semibold text-[var(--fg)]">{row.employee_name}</p><p className="text-[10px] text-[var(--text-soft)]">{row.taxable ? 'Objek pajak' : 'Non-objek pajak'}</p></div> },
    { key: 'jabatan_name', label: 'Jabatan', width: '17%' },
    { key: 'attendance_days', label: 'Hari Hadir', width: 82, align: 'center' },
    { key: 'approved_overtime_minutes', label: 'Lembur Disetujui', width: 112, align: 'center', render: (row) => formatHours(row.approved_overtime_minutes) },
    { key: 'gross_amount', label: 'Estimasi Bruto', width: 140, align: 'right', render: (row) => <span className="font-semibold tabular-nums">{formatRupiah(row.gross_amount)}</span> },
    { key: 'ready', label: 'Kesiapan', width: 150, render: (row) => row.ready ? <span className="rounded-full border border-[var(--success)]/20 bg-[var(--success)]/10 px-2 py-1 text-[10px] font-semibold text-[var(--success)]">Siap</span> : <span title={row.issue ?? ''} className="rounded-full border border-[var(--warning)]/20 bg-[var(--warning)]/10 px-2 py-1 text-[10px] font-semibold text-[var(--warning)]">Perlu pengaturan</span> },
  ];

  return <DataTable columns={columns} data={items} getRowKey={(row) => row.manpower_id} loading={loading} emptyText="Belum ada karyawan aktif di Company." minWidth={900} headerVariant="theme" />;
}
