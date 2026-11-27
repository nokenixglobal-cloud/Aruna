'use client';

import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDownToLine,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleDollarSign,
  FilePlus2,
  Plus,
  ReceiptText,
  Search,
} from 'lucide-react';

import ActionButton from '@/components/ui/buttons/ActionButton';
import StickyActionCard from '@/components/ui/cards/StickyActionCard';
import SummaryCard from '@/components/ui/cards/SummaryCard';
import GlassCard from '@/components/ui/cards/GlassCard';
import BaseModal from '@/components/modals/BaseModal';
import Drawer from '@/components/Drawer';
import EmptyState from '@/components/ui/common/EmptyState';
import PageHeader from '@/components/ui/common/PageHeader';
import DataTable, { type DataTableColumn } from '@/components/ui/forms/DataTable';
import DatePicker from '@/components/ui/forms/DatePicker';
import SearchableSelect from '@/components/ui/forms/SearchableSelect';
import SegmentedControl from '@/components/ui/forms/SegmentedControl';
import TextAreaInput from '@/components/ui/forms/TextAreaInput';
import TextInput from '@/components/ui/forms/TextInput';

import { useReceivables } from '../hooks/useReceivables';
import { createManualReceivable, getReceivablePaymentHistory, recordReceivablePayment } from '../services/receivable.service';
import type { ReceivableForm, ReceivablePaymentForm, ReceivablePaymentRecord, ReceivableRecord } from '../types/receivable.types';
import { formatReceivableCurrency, formatReceivableDate, receivableStatusLabel } from '../utils/receivable.utils';

type StatusFilter = 'ALL' | 'OPEN' | 'OVERDUE' | 'PAID';
type OriginFilter = 'ALL' | 'MANUAL' | 'OPERATIONAL';
type DrawerMode = 'create' | 'payment' | null;
type ConfirmMode = 'create' | 'payment' | null;

type ReceivableRow = ReceivableRecord & {
  no: number;
  originLabel: string;
  transactionDateLabel: string;
  dueDateLabel: string;
  amountLabel: string;
  paidLabel: string;
  outstandingLabel: string;
};

type PaymentHistoryRow = ReceivablePaymentRecord & {
  dateLabel: string;
  amountLabel: string;
  accountLabel: string;
};

const todayLocal = () => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
};

const blankReceivable = (): ReceivableForm => ({
  customer_name: '',
  source_label: '',
  reference_no: '',
  transaction_date: todayLocal(),
  due_date: '',
  amount: '',
  description: '',
});

const blankPayment = (): ReceivablePaymentForm => ({
  cash_account_id: '',
  payment_date: todayLocal(),
  amount: '',
  reference_no: '',
  description: '',
});

const toAmount = (value: string) => Number(value.replace(/\D/g, '') || 0);

const statusTone = (status: ReceivableRecord['status']) => {
  if (status === 'PAID') return 'bg-emerald-500/10 text-emerald-700';
  if (status === 'OVERDUE') return 'bg-rose-500/10 text-rose-700';
  return 'bg-blue-500/10 text-blue-700';
};

export default function ReceivablesPage() {
  const workspace = useReceivables();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [originFilter, setOriginFilter] = useState<OriginFilter>('ALL');
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState<ReceivableForm>(blankReceivable);
  const [payment, setPayment] = useState<ReceivablePaymentForm>(blankPayment);
  const [drawer, setDrawer] = useState<DrawerMode>(null);
  const [confirm, setConfirm] = useState<ConfirmMode>(null);
  const [target, setTarget] = useState<ReceivableRecord | null>(null);
  const [detail, setDetail] = useState<ReceivableRecord | null>(null);
  const [paymentHistory, setPaymentHistory] = useState<ReceivablePaymentRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ title: string; message: string; tone: 'success' | 'danger' } | null>(null);
  const [localError, setLocalError] = useState('');
  const pageSize = 10;

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('id');
    return workspace.records.filter((row) => {
      const matchesStatus = statusFilter === 'ALL' || row.status === statusFilter;
      const matchesOrigin = originFilter === 'ALL' || row.origin === originFilter;
      const transactionDate = String(row.transaction_date || '').slice(0, 10);
      const matchesFrom = !fromDate || transactionDate >= fromDate;
      const matchesTo = !toDate || transactionDate <= toDate;
      const searchText = [row.customer_name, row.reference_no, row.source_label, row.unit_name, row.description]
        .filter(Boolean)
        .join(' ')
        .toLocaleLowerCase('id');
      return matchesStatus && matchesOrigin && matchesFrom && matchesTo && (!query || searchText.includes(query));
    });
  }, [workspace.records, statusFilter, originFilter, search, fromDate, toDate]);

  const pageCount = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleRecords = filteredRecords.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const tableData: ReceivableRow[] = visibleRecords.map((row, index) => ({
    ...row,
    no: (currentPage - 1) * pageSize + index + 1,
    originLabel: row.origin === 'MANUAL' ? 'Manual' : `Operasional${row.unit_name ? ` · ${row.unit_name}` : ''}`,
    transactionDateLabel: formatReceivableDate(row.transaction_date),
    dueDateLabel: formatReceivableDate(row.due_date),
    amountLabel: formatReceivableCurrency(row.amount),
    paidLabel: formatReceivableCurrency(row.amount_paid),
    outstandingLabel: formatReceivableCurrency(row.outstanding_amount),
  }));

  const paymentHistoryRows: PaymentHistoryRow[] = paymentHistory.map((record) => ({
    ...record,
    dateLabel: formatReceivableDate(record.payment_date),
    amountLabel: formatReceivableCurrency(record.amount),
    accountLabel: [record.account_code, record.account_name, record.bank_name, record.account_number].filter(Boolean).join(' · ') || '-',
  }));

  const resetFilters = () => {
    setStatusFilter('ALL');
    setOriginFilter('ALL');
    setSearch('');
    setFromDate('');
    setToDate('');
    setPage(1);
  };

  const closeDrawer = () => {
    if (busy) return;
    setDrawer(null);
    setLocalError('');
  };

  const requestCreate = () => {
    if (!form.customer_name.trim() || !form.transaction_date || !toAmount(form.amount)) {
      setLocalError('Lengkapi nama pihak, tanggal transaksi, dan nominal piutang.');
      return;
    }
    if (form.due_date && form.due_date < form.transaction_date) {
      setLocalError('Tanggal jatuh tempo tidak boleh sebelum tanggal piutang.');
      return;
    }
    setLocalError('');
    setConfirm('create');
  };

  const create = async () => {
    setBusy(true);
    setLocalError('');
    try {
      await createManualReceivable({ ...form, amount: String(toAmount(form.amount)) });
      setConfirm(null);
      setDrawer(null);
      setForm(blankReceivable());
      setNotice({ title: 'Piutang dicatat', message: 'Piutang manual berhasil disimpan.', tone: 'success' });
      await workspace.reload();
    } catch (cause) {
      const message = (cause as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
      setLocalError(Array.isArray(message) ? message.join(', ') : message || (cause instanceof Error ? cause.message : 'Piutang gagal disimpan.'));
      setConfirm(null);
      setDrawer('create');
    } finally {
      setBusy(false);
    }
  };

  const openPayment = (record: ReceivableRecord) => {
    setTarget(record);
    setPayment({ ...blankPayment(), amount: String(record.outstanding_amount) });
    setLocalError('');
    setDrawer('payment');
  };

  const requestPayment = () => {
    const amount = toAmount(payment.amount);
    if (!target || !payment.cash_account_id || !payment.payment_date || amount <= 0) {
      setLocalError('Lengkapi akun kas, tanggal, dan nominal pembayaran.');
      return;
    }
    if (amount > Number(target.outstanding_amount)) {
      setLocalError('Nominal pembayaran melebihi sisa piutang.');
      return;
    }
    setLocalError('');
    setConfirm('payment');
  };

  const settle = async () => {
    if (!target || target.origin !== 'MANUAL') return;
    setBusy(true);
    setLocalError('');
    try {
      await recordReceivablePayment(target.id, { ...payment, amount: String(toAmount(payment.amount)) });
      setConfirm(null);
      setDrawer(null);
      setTarget(null);
      setPayment(blankPayment());
      setNotice({ title: 'Pembayaran dicatat', message: 'Penerimaan pembayaran telah masuk ke akun kas dan sisa piutang diperbarui.', tone: 'success' });
      await workspace.reload();
    } catch (cause) {
      const message = (cause as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
      setLocalError(Array.isArray(message) ? message.join(', ') : message || (cause instanceof Error ? cause.message : 'Pembayaran gagal dicatat.'));
      setConfirm(null);
      setDrawer('payment');
    } finally {
      setBusy(false);
    }
  };

  const openDetail = async (record: ReceivableRecord) => {
    setDetail(record);
    setPaymentHistory([]);
    setHistoryError('');
    if (record.origin !== 'MANUAL') return;
    setHistoryLoading(true);
    try {
      setPaymentHistory(await getReceivablePaymentHistory(record.id));
    } catch (cause) {
      setHistoryError((cause as Error)?.message || 'Riwayat pembayaran belum dapat dimuat.');
    } finally {
      setHistoryLoading(false);
    }
  };

  const columns: DataTableColumn<ReceivableRow>[] = [
    { key: 'no', label: 'No', width: 56, align: 'center' },
    {
      key: 'customer_name',
      label: 'Pelanggan / Pihak',
      width: 190,
      render: (row) => <span className="font-semibold text-[var(--fg)]">{row.customer_name}</span>,
    },
    { key: 'originLabel', label: 'Sumber', width: 190 },
    { key: 'source_label', label: 'Jenis Tagihan', width: 160, render: (row) => row.source_label || '-' },
    { key: 'reference_no', label: 'Referensi', width: 135, render: (row) => row.reference_no || '-' },
    { key: 'transactionDateLabel', label: 'Tanggal', width: 125 },
    { key: 'dueDateLabel', label: 'Jatuh Tempo', width: 130 },
    { key: 'amountLabel', label: 'Nilai Tagihan', width: 155, align: 'right' },
    { key: 'paidLabel', label: 'Dibayar', width: 145, align: 'right' },
    { key: 'outstandingLabel', label: 'Sisa Piutang', width: 155, align: 'right', cellClassName: 'font-bold text-[var(--primary)]' },
    {
      key: 'status',
      label: 'Status',
      width: 120,
      align: 'center',
      render: (row) => <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-bold ${statusTone(row.status)}`}>{receivableStatusLabel(row.status)}</span>,
    },
    {
      key: 'action',
      label: 'Aksi',
      width: 150,
      align: 'center',
      render: (row) => row.origin === 'MANUAL' && row.status !== 'PAID' ? (
        <ActionButton variant="primary" size="sm" icon={ArrowDownToLine} onClick={() => openPayment(row)}>Catat Bayar</ActionButton>
      ) : row.origin === 'OPERATIONAL' ? (
        <span className="text-[9px] font-medium text-[var(--text-soft)]">Dikelola di unit</span>
      ) : <span className="text-[9px] text-[var(--text-soft)]">-</span>,
    },
  ];

  const paymentHistoryColumns: DataTableColumn<PaymentHistoryRow>[] = [
    { key: 'dateLabel', label: 'Tanggal', width: 125 },
    { key: 'accountLabel', label: 'Akun Kas / Bank', width: 250 },
    { key: 'reference_no', label: 'Referensi', width: 145, render: (row) => row.reference_no || '-' },
    { key: 'amountLabel', label: 'Diterima', width: 150, align: 'right', cellClassName: 'font-bold text-[var(--primary)]' },
    { key: 'description', label: 'Keterangan', width: 190, render: (row) => row.description || '-' },
  ];

  return (
    <div className="space-y-6 px-2 pb-28 text-[var(--fg)]">
      <PageHeader
        title="Piutang"
        subtitle="Pantau sisa tagihan operasional dan kelola piutang manual perusahaan."
        icon={<CircleDollarSign size={23} />}
        className="mt-6"
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard title="Total Piutang Aktif" value={formatReceivableCurrency(workspace.summary.outstanding)} icon={CircleDollarSign} accent="blue" />
        <SummaryCard title="Jatuh Tempo" value={formatReceivableCurrency(workspace.summary.overdue)} icon={AlertCircle} accent="red" />
        <SummaryCard title="Piutang Manual Aktif" value={workspace.summary.manualCount} icon={FilePlus2} accent="cyan" />
        <SummaryCard title="Tagihan Operasional" value={workspace.summary.operationalCount} icon={ReceiptText} accent="emerald" />
      </div>

      <GlassCard className="space-y-4 p-4 sm:p-5">
        <div>
          <h2 className="text-sm font-bold text-[var(--fg)]">Filter Piutang</h2>
          <p className="mt-1 text-[10px] text-[var(--text-soft)]">Cari berdasarkan pihak, referensi, sumber, atau unit; filter juga berdasarkan tanggal transaksi.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <TextInput label="Pencarian" iconLeft={<Search size={16} />} value={search} onChange={(value) => { setSearch(String(value)); setPage(1); }} placeholder="Cari piutang..." />
          <SearchableSelect
            label="Sumber Piutang"
            value={originFilter}
            onChange={(value) => { setOriginFilter(String(value) as OriginFilter); setPage(1); }}
            options={[{ value: 'ALL', label: 'Semua Sumber' }, { value: 'MANUAL', label: 'Manual' }, { value: 'OPERATIONAL', label: 'Operasional Unit' }]}
          />
          <DatePicker label="Dari Tanggal" value={fromDate} onChange={(value) => { setFromDate(value || ''); setPage(1); }} maxDate={toDate ? new Date(`${toDate}T00:00:00`) : undefined} placeholder="Pilih tanggal awal" />
          <DatePicker label="Sampai Tanggal" value={toDate} onChange={(value) => { setToDate(value || ''); setPage(1); }} minDate={fromDate ? new Date(`${fromDate}T00:00:00`) : undefined} placeholder="Pilih tanggal akhir" />
        </div>
        <div className="flex justify-end">
          <ActionButton variant="ghost" size="sm" onClick={resetFilters}>Reset Filter</ActionButton>
        </div>
      </GlassCard>

      <GlassCard className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[var(--fg)]">Daftar Piutang</h2>
            <p className="mt-1 text-xs text-[var(--text-soft)]">Piutang unit bersifat baca-saja di sini; pembayaran operasional dikelola dari unit terkait.</p>
          </div>
          {!workspace.loading && <span className="rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-1.5 text-[10px] font-semibold text-[var(--text-soft)]">{filteredRecords.length} data</span>}
        </div>

        <SegmentedControl<StatusFilter>
          ariaLabel="Filter status piutang"
          size="sm"
          value={statusFilter}
          onChange={(value) => { setStatusFilter(value); setPage(1); }}
          options={[
            { value: 'ALL', label: 'Semua' },
            { value: 'OPEN', label: 'Belum Lunas' },
            { value: 'OVERDUE', label: 'Jatuh Tempo' },
            { value: 'PAID', label: 'Lunas' },
          ]}
        />

        {workspace.error && !workspace.loading ? (
          <EmptyState title="Data piutang belum dapat dimuat" description={workspace.error} actionLabel="Muat Ulang" onAction={() => void workspace.reload()} />
        ) : !workspace.loading && filteredRecords.length === 0 ? (
          <EmptyState
            title={workspace.records.length === 0 ? 'Belum ada piutang' : 'Tidak ada hasil yang cocok'}
            description={workspace.records.length === 0 ? 'Sisa tagihan penjualan unit akan muncul otomatis. Piutang lainnya dapat dicatat secara manual.' : 'Ubah status, tanggal, sumber, atau kata pencarian untuk melihat data lain.'}
          />
        ) : (
          <>
            <DataTable
              columns={columns}
              data={tableData}
              loading={workspace.loading}
              getRowKey={(row) => row.id}
              onRowClick={(row) => void openDetail(row)}
              rowClassName="focus-within:bg-[var(--surface-soft)]/40"
              minWidth={1620}
              headerVariant="theme"
              emptyText="Belum ada piutang."
            />
            {!workspace.loading && filteredRecords.length > pageSize && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[var(--text-soft)]">Halaman {currentPage} dari {pageCount}</p>
                <div className="flex gap-2">
                  <ActionButton variant="outline" size="sm" icon={ChevronLeft} disabled={currentPage <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>Sebelumnya</ActionButton>
                  <ActionButton variant="outline" size="sm" icon={ChevronRight} disabled={currentPage >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))}>Berikutnya</ActionButton>
                </div>
              </div>
            )}
          </>
        )}
      </GlassCard>

      <StickyActionCard
        icon={<FilePlus2 size={18} />}
        title="Pencatatan Piutang Manual"
        description="Catat tagihan perusahaan yang tidak berasal dari penjualan unit."
        action={<ActionButton icon={Plus} onClick={() => { setForm(blankReceivable()); setLocalError(''); setDrawer('create'); }}>Tambah Piutang</ActionButton>}
      />

      <Drawer
        open={drawer === 'create'}
        onClose={closeDrawer}
        title="Catat Piutang Manual"
        description="Gunakan untuk tagihan perusahaan yang tidak berasal dari penjualan unit."
        size="md"
        closeOnOverlayClick={!busy}
        closeOnEscape={!busy}
        contentClassName="px-4 pb-5 pt-4 sm:px-5"
        footer={
          <div className="flex gap-2">
            <ActionButton variant="outline" className="flex-1" disabled={busy} onClick={closeDrawer}>Batal</ActionButton>
            <ActionButton variant="primary" className="flex-1" disabled={busy || !form.customer_name.trim() || !toAmount(form.amount)} onClick={requestCreate}>Lanjutkan</ActionButton>
          </div>
        }
      >
        <div className="space-y-4">
          <TextInput label="Nama pelanggan / pihak" required value={form.customer_name} onChange={(value) => setForm({ ...form, customer_name: String(value) })} placeholder="Masukkan nama pihak" />
          <TextInput label="Sumber piutang" value={form.source_label} onChange={(value) => setForm({ ...form, source_label: String(value) })} placeholder="Contoh: Pinjaman atau tagihan jasa" />
          <TextInput label="Nomor referensi" value={form.reference_no} onChange={(value) => setForm({ ...form, reference_no: String(value) })} placeholder="Nomor dokumen (opsional)" />
          <DatePicker label="Tanggal piutang" value={form.transaction_date} onChange={(value) => setForm({ ...form, transaction_date: value || '' })} />
          <DatePicker label="Jatuh tempo" value={form.due_date} onChange={(value) => setForm({ ...form, due_date: value || '' })} minDate={form.transaction_date ? new Date(`${form.transaction_date}T00:00:00`) : undefined} />
          <TextInput label="Nominal piutang" prefix="Rp" required value={form.amount || ''} format="thousand" inputMode="numeric" placeholder="0" className="text-right" onChange={(value) => setForm({ ...form, amount: String(value) })} />
          <TextAreaInput label="Keterangan" value={form.description} onChange={(value) => setForm({ ...form, description: String(value) })} placeholder="Keterangan tambahan (opsional)" />
          {localError && <p role="alert" className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-xs text-rose-700">{localError}</p>}
        </div>
      </Drawer>

      <Drawer
        open={drawer === 'payment'}
        onClose={closeDrawer}
        title="Catat Pembayaran Piutang"
        description={target ? `${target.customer_name} · Sisa ${formatReceivableCurrency(target.outstanding_amount)}` : undefined}
        size="md"
        closeOnOverlayClick={!busy}
        closeOnEscape={!busy}
        contentClassName="px-4 pb-5 pt-4 sm:px-5"
        footer={
          <div className="flex gap-2">
            <ActionButton variant="outline" className="flex-1" disabled={busy} onClick={closeDrawer}>Batal</ActionButton>
            <ActionButton variant="primary" className="flex-1" disabled={busy || !payment.cash_account_id || !payment.payment_date || toAmount(payment.amount) <= 0 || toAmount(payment.amount) > Number(target?.outstanding_amount || 0)} onClick={requestPayment}>Lanjutkan</ActionButton>
          </div>
        }
      >
        <div className="space-y-4">
          {target?.origin === 'OPERATIONAL' ? (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-sm text-amber-800">
              Pembayaran tagihan operasional dicatat dari unit usaha agar saldo rekening unit dan transaksi penjualan tetap sinkron.
            </div>
          ) : (
            <>
              <SearchableSelect label="Akun kas / bank" required value={payment.cash_account_id} options={workspace.cashAccounts} onChange={(value) => setPayment({ ...payment, cash_account_id: String(value) })} placeholder="Pilih akun penerima" />
              <DatePicker label="Tanggal pembayaran" value={payment.payment_date} onChange={(value) => setPayment({ ...payment, payment_date: value || '' })} />
              <TextInput label="Nominal diterima" prefix="Rp" required value={payment.amount || ''} format="thousand" inputMode="numeric" placeholder="0" className="text-right" onChange={(value) => setPayment({ ...payment, amount: String(value) })} />
              <TextInput label="Nomor referensi" value={payment.reference_no} onChange={(value) => setPayment({ ...payment, reference_no: String(value) })} placeholder="Nomor bukti pembayaran (opsional)" />
              <TextAreaInput label="Keterangan" value={payment.description} onChange={(value) => setPayment({ ...payment, description: String(value) })} placeholder="Keterangan pembayaran (opsional)" />
            </>
          )}
          {localError && <p role="alert" className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-xs text-rose-700">{localError}</p>}
        </div>
      </Drawer>

      <BaseModal
        open={confirm === 'create'}
        onClose={() => !busy && setConfirm(null)}
        title="Konfirmasi Piutang Manual"
        subtitle={`${form.customer_name} · ${formatReceivableCurrency(toAmount(form.amount))}`}
        icon={<FilePlus2 size={19} />}
        role="alertdialog"
        size="sm"
        closeOnEsc={!busy}
        closeOnOverlay={!busy}
        footer={<div className="flex gap-2"><ActionButton variant="outline" disabled={busy} onClick={() => setConfirm(null)}>Periksa Lagi</ActionButton><ActionButton variant="primary" loading={busy} onClick={() => void create()}>Simpan Piutang</ActionButton></div>}
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">Piutang manual akan dicatat sebagai tagihan perusahaan. Pembayaran berikutnya dapat dicatat dari detail piutang ini.</p>
      </BaseModal>

      <BaseModal
        open={confirm === 'payment'}
        onClose={() => !busy && setConfirm(null)}
        title="Konfirmasi Pembayaran"
        subtitle={formatReceivableCurrency(toAmount(payment.amount))}
        icon={<ArrowDownToLine size={19} />}
        role="alertdialog"
        size="sm"
        closeOnEsc={!busy}
        closeOnOverlay={!busy}
        footer={<div className="flex gap-2"><ActionButton variant="outline" disabled={busy} onClick={() => setConfirm(null)}>Periksa Lagi</ActionButton><ActionButton variant="primary" loading={busy} onClick={() => void settle()}>Catat Pembayaran</ActionButton></div>}
      >
        <div className="space-y-2 text-sm text-[var(--text-soft)]">
          <p><span className="font-semibold text-[var(--fg)]">Pihak:</span> {target?.customer_name || '-'}</p>
          <p><span className="font-semibold text-[var(--fg)]">Akun kas:</span> {workspace.cashAccounts.find((account) => account.value === payment.cash_account_id)?.label || '-'}</p>
          <p><span className="font-semibold text-[var(--fg)]">Tanggal:</span> {formatReceivableDate(payment.payment_date)}</p>
          <p>Pembayaran akan mengurangi sisa piutang dan menambah saldo akun kas/bank.</p>
        </div>
      </BaseModal>

      <BaseModal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title="Detail Piutang"
        subtitle={detail ? `${detail.customer_name} · ${detail.reference_no || detail.source_label}` : undefined}
        size="lg"
        footer={<ActionButton variant="outline" onClick={() => setDetail(null)}>Tutup</ActionButton>}
      >
        {detail && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <DetailItem label="Sumber" value={detail.source_label} />
              <DetailItem label="Asal data" value={detail.origin === 'MANUAL' ? 'Input manual' : `Operasional · ${detail.unit_name || 'Unit usaha'}`} />
              <DetailItem label="Tanggal transaksi" value={formatReceivableDate(detail.transaction_date)} />
              <DetailItem label="Jatuh tempo" value={formatReceivableDate(detail.due_date)} />
              <DetailItem label="Nilai piutang" value={formatReceivableCurrency(detail.amount)} />
              <DetailItem label="Sudah dibayar" value={formatReceivableCurrency(detail.amount_paid)} />
              <DetailItem label="Sisa piutang" value={formatReceivableCurrency(detail.outstanding_amount)} highlight />
              <DetailItem label="Status" value={receivableStatusLabel(detail.status)} />
              <DetailItem label="Keterangan" value={detail.description || '-'} />
            </div>

            {detail.origin === 'MANUAL' ? (
              <section className="space-y-3">
                <div>
                  <h3 className="text-sm font-bold text-[var(--fg)]">Riwayat Pembayaran</h3>
                  <p className="mt-1 text-xs text-[var(--text-soft)]">Pembayaran yang sudah masuk ke akun kas/bank.</p>
                </div>
                {historyError ? (
                  <EmptyState title="Riwayat belum dapat dimuat" description={historyError} actionLabel="Coba lagi" onAction={() => void openDetail(detail)} variant="compact" />
                ) : !historyLoading && paymentHistoryRows.length === 0 ? (
                  <EmptyState title="Belum ada pembayaran" description="Riwayat pembayaran akan muncul setelah penerimaan dicatat." variant="compact" />
                ) : (
                  <DataTable columns={paymentHistoryColumns} data={paymentHistoryRows} loading={historyLoading} getRowKey={(row) => row.id} minWidth={850} headerVariant="theme" />
                )}
              </section>
            ) : (
              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-5 text-amber-800">
                Data ini berasal dari penjualan unit. Pembayaran dan perubahan sisa tagihan dikelola melalui alur unit terkait.
              </div>
            )}
          </div>
        )}
      </BaseModal>

      <BaseModal
        open={Boolean(notice)}
        onClose={() => setNotice(null)}
        title={notice?.title}
        icon={notice?.tone === 'success' ? <CheckCircle2 size={19} /> : <CircleAlert size={19} />}
        role="alertdialog"
        size="sm"
        footer={<ActionButton variant={notice?.tone === 'success' ? 'primary' : 'outline'} onClick={() => setNotice(null)}>Mengerti</ActionButton>}
      >
        <p className={`rounded-xl border px-4 py-3 text-sm ${notice?.tone === 'success' ? 'border-emerald-500/20 bg-emerald-500/5 text-emerald-700' : 'border-rose-500/20 bg-rose-500/5 text-rose-700'}`}>{notice?.message}</p>
      </BaseModal>
    </div>
  );
}

function DetailItem({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="border-b border-[var(--border-soft)] pb-2">
      <p className="text-xs text-[var(--text-soft)]">{label}</p>
      <p className={`mt-1 break-words text-sm font-semibold ${highlight ? 'text-[var(--primary)]' : 'text-[var(--fg)]'}`}>{value}</p>
    </div>
  );
}
