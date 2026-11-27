//=================================================================================================
//apps\web\app\dashboard\(company)\company-profile\kepemilikan\components\CompanyOwnershipTable.tsx
//=================================================================================================
"use client";

import { Trash2 } from 'lucide-react';
import RowActionMenu from '@/components/ui/common/RowActionMenu';
import DataTable, { type DataTableColumn } from '@/components/ui/forms/DataTable';
import type { CompanyOwner } from '../types/companyOwnership.types';

export default function CompanyOwnershipTable({ data, loading, onDelete }: { data: CompanyOwner[]; loading?: boolean; onDelete: (id: string) => void }) {
  const columns: DataTableColumn<CompanyOwner & { rowNumber: number }>[] = [
    { key: 'rowNumber', label: 'No', width: 58, align: 'center', render: (row) => <span className="font-medium text-[var(--text-soft)]">{row.rowNumber}</span> },
    {
      key: 'name',
      label: 'Nama Pemilik',
      width: 250,
      render: (row) => (
        <div className="flex min-w-0 items-center gap-2">
          <RowActionMenu actions={[{ label: 'Hapus pemilik', icon: <Trash2 size={16} />, danger: true, onClick: () => onDelete(row.id) }]} />
          <span className="truncate font-semibold text-[var(--fg)]">{row.name || '—'}</span>
        </div>
      ),
    },
    { key: 'ownershipPercentage', label: 'Persentase Kepemilikan', width: 190, align: 'right', render: (row) => row.ownershipPercentage == null ? <span className="text-xs text-[var(--text-soft)]">—</span> : <span className="font-semibold tabular-nums text-[var(--fg)]">{Number(row.ownershipPercentage).toLocaleString('id-ID', { maximumFractionDigits: 2 })}%</span> },
    { key: 'nik', label: 'No. KTP', width: 160, render: (row) => <span className="text-[var(--text-soft)]">{row.nik || '—'}</span> },
    { key: 'npwp', label: 'NPWP', width: 160, render: (row) => <span className="text-[var(--text-soft)]">{row.npwp || '—'}</span> },
    { key: 'address', label: 'Alamat', width: 300, render: (row) => <span className="block max-w-[280px] truncate text-[var(--text-soft)]" title={row.address || '—'}>{row.address || '—'}</span> },
  ];

  const rows = data.map((row, index) => ({ ...row, rowNumber: index + 1 }));
  return <DataTable columns={columns} data={rows} loading={loading} getRowKey={(row) => row.id} minWidth={1120} headerVariant="theme" />;
}
