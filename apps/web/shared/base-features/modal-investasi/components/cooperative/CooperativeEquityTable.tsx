"use client";

import DataTable, { type DataTableColumn } from '@/components/ui/forms/DataTable';
import GlassCard from '@/components/ui/cards/GlassCard';
import type { EquityItem } from '../../types/equity.types';

type Props = { items: EquityItem[]; loading?: boolean };
type MemberRow = { id: string; name: string; principal: number; mandatory: number; voluntary: number; total: number };

const formatRupiah = (value: number) => `Rp ${Number(value || 0).toLocaleString('id-ID')}`;

function summarizeByMember(items: EquityItem[]): MemberRow[] {
  const members = new Map<string, MemberRow>();
  for (const item of items) {
    const name = item.partyName || 'Anggota';
    const id = item.partyId || `name:${name}`;
    const member = members.get(id) ?? { id, name, principal: 0, mandatory: 0, voluntary: 0, total: 0 };
    const amount = Number(item.amountIn || 0);
    if (item.sourceType === 'IURAN_POKOK') member.principal += amount;
    if (item.sourceType === 'IURAN_WAJIB') member.mandatory += amount;
    if (item.sourceType === 'IURAN_SUKARELA') member.voluntary += amount;
    member.total = member.principal + member.mandatory + member.voluntary;
    members.set(id, member);
  }
  return [...members.values()].sort((a, b) => a.name.localeCompare(b.name, 'id'));
}

export default function CooperativeEquityTable({ items, loading = false }: Props) {
  const columns: DataTableColumn<MemberRow>[] = [
    { key: 'name', label: 'Anggota', width: 230, cellClassName: 'font-semibold' },
    { key: 'principal', label: 'Simpanan Pokok', width: 180, align: 'right', render: (row) => formatRupiah(row.principal) },
    { key: 'mandatory', label: 'Simpanan Wajib', width: 180, align: 'right', render: (row) => formatRupiah(row.mandatory) },
    { key: 'voluntary', label: 'Simpanan Sukarela', width: 190, align: 'right', render: (row) => formatRupiah(row.voluntary) },
    { key: 'total', label: 'Total Ekuitas', width: 190, align: 'right', cellClassName: 'font-bold text-[var(--primary)]', render: (row) => formatRupiah(row.total) },
  ];

  return (
    <GlassCard className="space-y-4 p-4 sm:p-5">
      <div>
        <h2 className="text-base font-bold text-[var(--fg)]">Rekap Simpanan Anggota</h2>
        <p className="mt-1 text-xs text-[var(--text-soft)]">Ringkasan simpanan pokok, wajib, dan sukarela per anggota.</p>
      </div>
      <DataTable columns={columns} data={summarizeByMember(items)} loading={loading} getRowKey={(row) => row.id} minWidth={850} headerVariant="theme" />
    </GlassCard>
  );
}
