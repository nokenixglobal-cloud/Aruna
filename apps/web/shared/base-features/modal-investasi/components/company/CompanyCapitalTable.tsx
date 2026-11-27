"use client";

import DataTable, { type DataTableColumn } from '@/components/ui/forms/DataTable';
import RowActionMenu from '@/components/ui/common/RowActionMenu';
import { CircleX, PencilLine, ReceiptText } from 'lucide-react';
import type { EquityItem } from '../../types/equity.types';

type Props = {
  items: EquityItem[];
  loading?: boolean;
  onDetail?: (item: EquityItem) => void;
  onCorrect?: (item: EquityItem) => void;
  onCancel?: (item: EquityItem) => void;
};
type Row = EquityItem & { no: number; typeLabel: string; dateLabel: string; amountLabel: string; accountLabel: string };

const formatAmount = (value: number) => Number(value || 0).toLocaleString('id-ID');
const formatDate = (value?: string) => {
  if (!value) return '-';
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
};
const sourceTypeLabel = (sourceType: EquityItem['sourceType']) => ({
  OPENING_CAPITAL: 'Modal Awal',
  CAPITAL_ADDITION: 'Tambahan Modal',
  OWNER_INVESTMENT: 'Investasi Pemilik',
  MEMBER_EQUITY: 'Ekuitas Anggota',
  IURAN_POKOK: 'Simpanan Pokok',
  IURAN_WAJIB: 'Simpanan Wajib',
  IURAN_SUKARELA: 'Simpanan Sukarela',
  SHU_DITAHAN: 'SHU Ditahan',
  HIBAH: 'Hibah',
  MODAL_PENYERTAAN: 'Modal Penyertaan',
}[sourceType] ?? 'Transaksi Modal');
const canManageTransaction = (item: EquityItem) =>
  ['OPENING_CAPITAL', 'CAPITAL_ADDITION', 'OWNER_INVESTMENT'].includes(item.sourceType);

export default function CompanyCapitalTable({ items, loading = false, onDetail, onCorrect, onCancel }: Props) {
  const rows: Row[] = [...items]
    .sort((a, b) => String(b.transactionDate || '').localeCompare(String(a.transactionDate || '')))
    .map((item, index) => ({
      ...item,
      no: index + 1,
      typeLabel: sourceTypeLabel(item.sourceType),
      dateLabel: formatDate(item.transactionDate),
      amountLabel: formatAmount(item.amountIn),
      accountLabel: [item.cashAccountName, item.bankName, item.accountHolderName, item.cashAccountNumber].filter(Boolean).join(' · ') || '-',
    }));

  const columns: DataTableColumn<Row>[] = [
    { key: 'no', label: 'No.', width: 56, align: 'center' },
    {
      key: 'partyName', label: 'Nama Pemilik / Investor', width: 240,
      render: (row) => <div className="flex min-w-0 items-center gap-1.5">
        {!row.isReversed && canManageTransaction(row) && <div className="shrink-0" onClick={(event) => event.stopPropagation()}>
          <RowActionMenu actions={[
            { label: 'Koreksi Pemilik / Keterangan', icon: <PencilLine size={16} />, onClick: () => onCorrect?.(row) },
            { label: 'Batalkan Transaksi', icon: <CircleX size={16} />, onClick: () => onCancel?.(row), danger: true },
          ]} />
        </div>}
        <div className="min-w-0">
          <p className="truncate font-semibold text-[var(--fg)]">{row.partyName || 'Pemilik / Investor'}</p>
          <div className="mt-0.5 flex items-center gap-2">
            {row.partyType && <span className="text-[9px] uppercase tracking-wide text-[var(--text-soft)]">{row.partyType}</span>}
            {row.isReversed && <span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-[9px] font-semibold text-rose-600">Dibatalkan</span>}
          </div>
        </div>
      </div>,
    },
    { key: 'accountLabel', label: 'Akun Kas / Bank', width: 240 },
    { key: 'typeLabel', label: 'Jenis Transaksi', width: 170 },
    { key: 'dateLabel', label: 'Tanggal', width: 140 },
    { key: 'amountLabel', label: 'Nilai (Rp)', width: 150, align: 'right', cellClassName: 'font-bold tabular-nums text-[var(--primary)]' },
    { key: 'description', label: 'Keterangan', width: 250, render: (row) => row.isReversed ? (row.reversalDescription || row.description || '-') : (row.description || '-') },
  ];

  return (
    <section className="space-y-3">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
          <ReceiptText size={18} />
        </span>
        <div>
          <h2 className="text-base font-bold text-[var(--fg)]">Riwayat Modal &amp; Investasi</h2>
          <p className="mt-1 text-xs text-[var(--text-soft)]">Pilih baris transaksi untuk melihat rincian lengkap.</p>
        </div>
      </div>
      <DataTable columns={columns} data={rows} loading={loading} getRowKey={(row) => row.id} onRowClick={(row) => onDetail?.(row)} rowClassName="focus-within:bg-[var(--surface-soft)]/40" minWidth={1246} headerVariant="theme" />
    </section>
  );
}
