'use client';

import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  CircleDollarSign,
  FilePlus2,
  Landmark,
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

import { useTaxObligations } from '../hooks/useTaxObligations';
import { createTaxObligation, getTaxPaymentHistory, recordTaxPayment } from '../services/tax-obligation.service';
import type {
  OperationalSalesTaxRecord,
  TaxObligationForm,
  TaxObligationRecord,
  TaxPaymentForm,
  TaxPaymentRecord,
} from '../types/tax-obligation.types';
import { formatTaxCurrency, formatTaxDate, taxStatusLabel } from '../utils/tax-obligation.utils';

type ObligationFilter = 'ALL' | 'OPEN' | 'OVERDUE' | 'PAID';
type PaymentStatusFilter = 'ALL' | 'PAID' | 'UNPAID';
type DrawerMode = 'create' | 'payment' | null;
type DialogMode = 'confirm-create' | 'confirm-payment' | 'detail' | 'notice' | null;

type OperationalTaxRow = OperationalSalesTaxRecord & {
  dateLabel: string;
  orderLabel: string;
  paymentLabel: string;
  transactionLabel: string;
  taxLabel: string;
};

type ObligationRow = TaxObligationRecord & {
  periodLabel: string;
  dueDateLabel: string;
  baseLabel: string;
  amountLabel: string;
  paidLabel: string;
  outstandingLabel: string;
};

type PaymentHistoryRow = TaxPaymentRecord & {
  dateLabel: string;
  accountLabel: string;
  amountLabel: string;
};

const todayLocal = () => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
};

const blankTaxForm = (): TaxObligationForm => ({
  tax_type_id: '',
  period: todayLocal().slice(0, 7),
  due_date: '',
  reference_no: '',
  tax_base: '',
  amount: '',
  description: '',
});

const blankPayment = (): TaxPaymentForm => ({
  cash_account_id: '',
  payment_date: todayLocal(),
  amount: '',
  reference_no: '',
  description: '',
});

const numericAmount = (value: string) => Number(value.replace(/\D/g, '') || 0);

function statusTone(status: TaxObligationRecord['status']) {
  if (status === 'PAID') return 'bg-emerald-500/10 text-emerald-700';
  if (status === 'OVERDUE') return 'bg-rose-500/10 text-rose-700';
  return 'bg-blue-500/10 text-blue-700';
}

function displayPaymentStatus(value?: string | null) {
  const normalized = String(value ?? '').trim().toLowerCase();
  if (['paid', 'lunas', 'settled', 'completed'].includes(normalized)) return 'Dibayar';
  if (!normalized) return 'Tidak diketahui';
  return normalized === 'unpaid' ? 'Belum dibayar' : normalized.replace(/_/g, ' ');
}

function isPaid(value?: string | null) {
  return ['paid', 'lunas', 'settled', 'completed'].includes(String(value ?? '').trim().toLowerCase());
}

export default function TaxObligationsPage() {
  const workspace = useTaxObligations();
  const [obligationFilter, setObligationFilter] = useState<ObligationFilter>('ALL');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<PaymentStatusFilter>('ALL');
  const [search, setSearch] = useState('');
  const [unitFilter, setUnitFilter] = useState('ALL');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [form, setForm] = useState<TaxObligationForm>(blankTaxForm);
  const [payment, setPayment] = useState<TaxPaymentForm>(blankPayment);
  const [target, setTarget] = useState<TaxObligationRecord | null>(null);
  const [detail, setDetail] = useState<TaxObligationRecord | OperationalSalesTaxRecord | null>(null);
  const [paymentHistory, setPaymentHistory] = useState<TaxPaymentRecord[]>([]);
  const [paymentHistoryLoading, setPaymentHistoryLoading] = useState(false);
  const [paymentHistoryError, setPaymentHistoryError] = useState('');
  const [drawer, setDrawer] = useState<DrawerMode>(null);
  const [dialog, setDialog] = useState<DialogMode>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState({ title: '', message: '', tone: 'success' as 'success' | 'danger' });

  const query = search.trim().toLocaleLowerCase('id');
  const sourceRows = useMemo<OperationalTaxRow[]>(() => workspace.operationalSalesTax
    .filter((row) => {
      const date = String(row.transaction_date ?? '').slice(0, 10);
      const content = [row.order_number, row.customer_name, row.unit_name, row.order_status, row.payment_status]
        .filter(Boolean).join(' ').toLocaleLowerCase('id');
      return (unitFilter === 'ALL' || row.unit_uuid === unitFilter)
        && (!fromDate || date >= fromDate)
        && (!toDate || date <= toDate)
        && (paymentStatusFilter === 'ALL'
          || (paymentStatusFilter === 'PAID' ? isPaid(row.payment_status) : !isPaid(row.payment_status)))
        && (!query || content.includes(query));
    })
    .map((row) => ({
      ...row,
      dateLabel: formatTaxDate(row.transaction_date),
      orderLabel: String(row.order_number || row.source_id),
      paymentLabel: displayPaymentStatus(row.payment_status),
      transactionLabel: formatTaxCurrency(row.transaction_amount),
      taxLabel: formatTaxCurrency(row.tax_amount),
    })), [workspace.operationalSalesTax, unitFilter, fromDate, toDate, paymentStatusFilter, query]);

  const obligationRows = useMemo<ObligationRow[]>(() => workspace.records
    .filter((row) => obligationFilter === 'ALL' || row.status === obligationFilter)
    .map((row) => ({
      ...row,
      periodLabel: String(row.period).slice(0, 7),
      dueDateLabel: formatTaxDate(row.due_date),
      baseLabel: formatTaxCurrency(row.tax_base),
      amountLabel: formatTaxCurrency(row.amount),
      paidLabel: formatTaxCurrency(row.amount_paid),
      outstandingLabel: formatTaxCurrency(row.outstanding_amount),
    })), [workspace.records, obligationFilter]);

  const unitOptions = useMemo(() => {
    const units = new Map<string, string>();
    workspace.operationalSalesTax.forEach((row) => units.set(row.unit_uuid, row.unit_name));
    return [
      { value: 'ALL', label: 'Semua Unit' },
      ...Array.from(units.entries()).map(([value, label]) => ({ value, label })),
    ];
  }, [workspace.operationalSalesTax]);

  const selectedType = workspace.taxTypes.find((item) => item.id === form.tax_type_id);
  const paymentHistoryRows: PaymentHistoryRow[] = paymentHistory.map((row) => ({
    ...row,
    dateLabel: formatTaxDate(row.payment_date),
    accountLabel: [row.account_code, row.account_name, row.bank_name, row.account_number].filter(Boolean).join(' · ') || '-',
    amountLabel: formatTaxCurrency(row.amount),
  }));

  const openDetail = async (row: TaxObligationRecord | OperationalSalesTaxRecord) => {
    setDetail(row);
    setDialog('detail');
    setPaymentHistory([]);
    setPaymentHistoryError('');
    if (!('tax_name' in row)) return;
    setPaymentHistoryLoading(true);
    try {
      setPaymentHistory(await getTaxPaymentHistory(row.id));
    } catch (cause) {
      setPaymentHistoryError((cause as Error)?.message || 'Riwayat pembayaran belum dapat dimuat.');
    } finally {
      setPaymentHistoryLoading(false);
    }
  };
  const closeDrawer = () => {
    if (busy) return;
    setDrawer(null);
    setError('');
  };

  const resetFilters = () => {
    setSearch('');
    setUnitFilter('ALL');
    setFromDate('');
    setToDate('');
    setPaymentStatusFilter('ALL');
  };

  const requestCreate = () => {
    if (!form.tax_type_id || !/^\d{4}-(0[1-9]|1[0-2])$/.test(form.period) || numericAmount(form.amount) <= 0) {
      setError('Pilih jenis pajak dan masa pajak, lalu isi nominal kewajiban yang valid.');
      return;
    }
    setError('');
    setDialog('confirm-create');
  };

  const saveTax = async () => {
    setBusy(true);
    setError('');
    try {
      await createTaxObligation({
        ...form,
        tax_base: String(numericAmount(form.tax_base)),
        amount: String(numericAmount(form.amount)),
      });
      setDialog('notice');
      setNotice({ title: 'Kewajiban pajak dicatat', message: 'Kewajiban periode berhasil disimpan. Nilai transaksi unit tetap ditampilkan terpisah sebagai data sumber.', tone: 'success' });
      setDrawer(null);
      setForm(blankTaxForm());
      await workspace.reload();
    } catch (cause) {
      setError((cause as any)?.response?.data?.message || (cause instanceof Error ? cause.message : 'Kewajiban pajak gagal disimpan.'));
      setDialog(null);
      setDrawer('create');
    } finally {
      setBusy(false);
    }
  };

  const requestPayment = () => {
    const amount = numericAmount(payment.amount);
    if (!target || !payment.cash_account_id || !payment.payment_date || amount <= 0) {
      setError('Lengkapi akun kas/bank, tanggal, dan nominal pembayaran.');
      return;
    }
    if (amount > target.outstanding_amount) {
      setError('Pembayaran tidak boleh melebihi sisa kewajiban pajak.');
      return;
    }
    setError('');
    setDialog('confirm-payment');
  };

  const savePayment = async () => {
    if (!target) return;
    setBusy(true);
    setError('');
    try {
      await recordTaxPayment(target.id, { ...payment, amount: String(numericAmount(payment.amount)) });
      setDialog('notice');
      setNotice({ title: 'Pembayaran dicatat', message: 'Pembayaran pajak berhasil dicatat dan saldo akun kas/bank diperbarui.', tone: 'success' });
      setDrawer(null);
      setTarget(null);
      setPayment(blankPayment());
      await workspace.reload();
    } catch (cause) {
      setError((cause as any)?.response?.data?.message || (cause instanceof Error ? cause.message : 'Pembayaran pajak gagal dicatat.'));
      setDialog(null);
      setDrawer('payment');
    } finally {
      setBusy(false);
    }
  };

  const operationalColumns: DataTableColumn<OperationalTaxRow>[] = [
    { key: 'dateLabel', label: 'Tanggal', width: 125 },
    { key: 'orderLabel', label: 'No. Pesanan', width: 145, render: (row) => <span className="font-semibold">{row.orderLabel}</span> },
    { key: 'unit_name', label: 'Company Unit', width: 190 },
    { key: 'customer_name', label: 'Pelanggan', width: 180, render: (row) => row.customer_name || 'Pelanggan' },
    { key: 'transactionLabel', label: 'Nilai Pesanan', width: 160, align: 'right' },
    { key: 'taxLabel', label: 'Pajak Tercatat', width: 160, align: 'right', cellClassName: 'font-bold text-[var(--primary)]' },
    { key: 'paymentLabel', label: 'Status Pembayaran', width: 155 },
  ];

  const obligationColumns: DataTableColumn<ObligationRow>[] = [
    { key: 'tax_name', label: 'Jenis Pajak', width: 190, render: (row) => <div><p className="font-semibold">{row.tax_name}</p><p className="mt-0.5 text-[10px] text-[var(--text-soft)]">{row.tax_code} · {row.tax_category}</p></div> },
    { key: 'periodLabel', label: 'Masa Pajak', width: 115 },
    { key: 'dueDateLabel', label: 'Jatuh Tempo', width: 135 },
    { key: 'baseLabel', label: 'Dasar Pengenaan', width: 155, align: 'right' },
    { key: 'amountLabel', label: 'Kewajiban', width: 150, align: 'right' },
    { key: 'paidLabel', label: 'Dibayar', width: 145, align: 'right' },
    { key: 'outstandingLabel', label: 'Sisa', width: 145, align: 'right', cellClassName: 'font-bold text-[var(--primary)]' },
    { key: 'status', label: 'Status', width: 115, align: 'center', render: (row) => <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-bold ${statusTone(row.status)}`}>{taxStatusLabel(row.status)}</span> },
    { key: 'actions', label: 'Aksi', width: 135, align: 'center', render: (row) => row.status !== 'PAID' ? <ActionButton variant="primary" size="sm" icon={Landmark} onClick={() => { setTarget(row); setPayment({ ...blankPayment(), amount: String(row.outstanding_amount) }); setError(''); setDrawer('payment'); }}>Catat Bayar</ActionButton> : <span className="text-xs text-[var(--text-soft)]">Lunas</span> },
  ];

  const paymentHistoryColumns: DataTableColumn<PaymentHistoryRow>[] = [
    { key: 'dateLabel', label: 'Tanggal', width: 125 },
    { key: 'accountLabel', label: 'Akun Kas / Bank', width: 255 },
    { key: 'reference_no', label: 'Referensi', width: 150, render: (row) => row.reference_no || '-' },
    { key: 'amountLabel', label: 'Dibayar', width: 150, align: 'right', cellClassName: 'font-bold text-[var(--primary)]' },
    { key: 'description', label: 'Keterangan', width: 190, render: (row) => row.description || '-' },
  ];

  return (
    <div className="space-y-6 px-2 pb-28 text-[var(--fg)]">
      <PageHeader
        title="Pajak & Kewajiban"
        subtitle="Pantau pajak yang tercatat pada transaksi unit dan kelola kewajiban periode perusahaan."
        icon={<ReceiptText size={23} />}
        className="mt-6"
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard title="Pajak pada Pesanan Unit" value={formatTaxCurrency(workspace.summary.operationalTax)} icon={ReceiptText} accent="blue" />
        <SummaryCard title="Pesanan dengan Pajak" value={workspace.summary.operationalCount} icon={CalendarDays} accent="cyan" />
        <SummaryCard title="Sisa Kewajiban Periode" value={formatTaxCurrency(workspace.summary.outstanding)} icon={CircleDollarSign} accent="red" />
        <SummaryCard title="Kewajiban Jatuh Tempo" value={formatTaxCurrency(workspace.summary.overdue)} icon={AlertCircle} accent="orange" />
      </div>

      {workspace.error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/20 bg-rose-500/5 px-4 py-3 text-sm text-rose-700">
          <span>{workspace.error}</span>
          <ActionButton variant="outline" size="sm" onClick={() => void workspace.reload()}>Muat Ulang</ActionButton>
        </div>
      )}

      <GlassCard className="space-y-4 p-4 sm:p-5">
        <div>
          <h2 className="text-sm font-bold">Filter Transaksi Pajak Unit</h2>
          <p className="mt-1 text-[10px] leading-5 text-[var(--text-soft)]">Menampilkan nilai pajak yang tercatat pada pesanan company unit. Nilai ini belum dikurangi pajak masukan atau direkonsiliasi sebagai nilai setor final.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <TextInput label="Cari pesanan / pelanggan" iconLeft={<Search size={16} />} value={search} onChange={(value) => setSearch(value)} placeholder="Cari data transaksi..." />
          <SearchableSelect label="Company Unit" value={unitFilter} onChange={(value) => setUnitFilter(value)} options={unitOptions} />
          <DatePicker label="Dari tanggal" value={fromDate} onChange={(value) => setFromDate(value || '')} maxDate={toDate ? new Date(`${toDate}T00:00:00`) : undefined} />
          <DatePicker label="Sampai tanggal" value={toDate} onChange={(value) => setToDate(value || '')} minDate={fromDate ? new Date(`${fromDate}T00:00:00`) : undefined} />
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-[var(--fg)]">Pembayaran</span>
            <SegmentedControl<PaymentStatusFilter>
              ariaLabel="Filter status pembayaran pesanan"
              size="sm"
              value={paymentStatusFilter}
              onChange={setPaymentStatusFilter}
              options={[{ value: 'ALL', label: 'Semua' }, { value: 'PAID', label: 'Dibayar' }, { value: 'UNPAID', label: 'Belum' }]}
            />
          </div>
        </div>
        <div className="flex justify-end"><ActionButton variant="ghost" size="sm" onClick={resetFilters}>Reset Filter</ActionButton></div>
      </GlassCard>

      <GlassCard className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold">Pajak dari Transaksi Operasional</h2>
            <p className="mt-1 text-xs text-[var(--text-soft)]">Sumber: pesanan aktif milik company unit. Data bersifat baca-saja dan tidak menggantikan rekonsiliasi pajak.</p>
          </div>
          {!workspace.loading && <span className="rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-1.5 text-[10px] font-semibold text-[var(--text-soft)]">{sourceRows.length} transaksi</span>}
        </div>
        {!workspace.loading && sourceRows.length === 0 ? (
          <EmptyState
            title={workspace.operationalSalesTax.length ? 'Tidak ada transaksi yang cocok' : 'Belum ada pajak transaksi unit'}
            description={workspace.operationalSalesTax.length ? 'Ubah kata kunci, company unit, status pembayaran, atau rentang tanggal.' : 'Pesanan company unit yang memiliki nilai pajak tercatat akan muncul di sini.'}
            variant="compact"
          />
        ) : (
          <DataTable
            columns={operationalColumns}
            data={sourceRows}
            loading={workspace.loading}
            getRowKey={(row) => row.source_id}
            onRowClick={(row) => void openDetail(row)}
            minWidth={1080}
            headerVariant="theme"
            emptyText="Belum ada transaksi pajak."
          />
        )}
      </GlassCard>

      <GlassCard className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-base font-bold">Kewajiban Periode & Pelunasan</h2>
            <p className="mt-1 text-xs text-[var(--text-soft)]">Angka kewajiban final periode dicatat setelah perhitungan dan rekonsiliasi pajak.</p>
          </div>
          {!workspace.loading && <span className="rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-1.5 text-[10px] font-semibold text-[var(--text-soft)]">{obligationRows.length} kewajiban</span>}
        </div>
        <SegmentedControl<ObligationFilter>
          ariaLabel="Filter status kewajiban pajak"
          size="sm"
          value={obligationFilter}
          onChange={setObligationFilter}
          options={[
            { value: 'ALL', label: 'Semua' },
            { value: 'OPEN', label: 'Belum Dibayar' },
            { value: 'OVERDUE', label: 'Jatuh Tempo' },
            { value: 'PAID', label: 'Lunas' },
          ]}
        />
        {!workspace.loading && obligationRows.length === 0 ? (
          <EmptyState title="Belum ada kewajiban periode" description="Setelah menghitung dan merekonsiliasi pajak periode, catat kewajiban final untuk memantau pelunasannya." variant="compact" />
        ) : (
          <DataTable columns={obligationColumns} data={obligationRows} loading={workspace.loading} getRowKey={(row) => row.id} onRowClick={(row) => void openDetail(row)} minWidth={1320} headerVariant="theme" emptyText="Belum ada kewajiban pajak." />
        )}
      </GlassCard>

      <StickyActionCard
        icon={<FilePlus2 size={18} />}
        title="Kewajiban Pajak Periode"
        description="Catat nilai final setelah transaksi pajak direkonsiliasi."
        action={<ActionButton icon={Plus} disabled={!workspace.taxTypes.length} onClick={() => { setForm({ ...blankTaxForm(), tax_type_id: workspace.taxTypes[0]?.id ?? '' }); setError(''); setDrawer('create'); }}>Catat Kewajiban</ActionButton>}
      />

      <Drawer
        open={drawer === 'create'}
        onClose={closeDrawer}
        title="Catat Kewajiban Periode"
        description="Masukkan hasil perhitungan final setelah meninjau pajak dari transaksi unit dan data lain perusahaan."
        size="md"
        closeOnOverlayClick={!busy}
        closeOnEscape={!busy}
        contentClassName="px-4 pb-5 pt-4 sm:px-5"
        footer={<div className="flex gap-2"><ActionButton variant="outline" className="flex-1" disabled={busy} onClick={closeDrawer}>Batal</ActionButton><ActionButton variant="primary" className="flex-1" disabled={busy || !form.tax_type_id || !form.period || numericAmount(form.amount) <= 0} onClick={requestCreate}>Lanjutkan</ActionButton></div>}
      >
        <div className="space-y-4">
          <SearchableSelect label="Jenis pajak" required value={form.tax_type_id} options={workspace.taxTypes.map((item) => ({ value: item.id, label: `${item.name} · ${item.code}` }))} onChange={(value) => setForm({ ...form, tax_type_id: value })} />
          {selectedType && <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-2.5 text-xs text-[var(--text-soft)]">{selectedType.category} · {selectedType.type} · Tarif pengaturan {selectedType.rate ?? 0}%</div>}
          <TextInput label="Masa pajak" required type="month" value={form.period} onChange={(value) => setForm({ ...form, period: String(value).slice(0, 7) })} />
          <DatePicker label="Jatuh tempo" value={form.due_date} onChange={(value) => setForm({ ...form, due_date: value || '' })} />
          <TextInput label="Dasar pengenaan" prefix="Rp" value={form.tax_base} format="thousand" inputMode="numeric" placeholder="0" className="text-right" onChange={(value) => setForm({ ...form, tax_base: value })} />
          <TextInput label="Kewajiban final" prefix="Rp" required value={form.amount} format="thousand" inputMode="numeric" placeholder="0" className="text-right" onChange={(value) => setForm({ ...form, amount: value })} />
          <TextInput label="Nomor referensi" value={form.reference_no} onChange={(value) => setForm({ ...form, reference_no: value })} placeholder="Nomor laporan / dokumen" />
          <TextAreaInput label="Catatan rekonsiliasi" value={form.description} onChange={(value) => setForm({ ...form, description: String(value) })} placeholder="Catatan sumber perhitungan (opsional)" />
          {error && <p role="alert" className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-xs text-rose-700">{error}</p>}
        </div>
      </Drawer>

      <Drawer
        open={drawer === 'payment'}
        onClose={closeDrawer}
        title="Catat Pelunasan Pajak"
        description={target ? `${target.tax_name} · Masa ${target.period} · Sisa ${formatTaxCurrency(target.outstanding_amount)}` : undefined}
        size="md"
        closeOnOverlayClick={!busy}
        closeOnEscape={!busy}
        contentClassName="px-4 pb-5 pt-4 sm:px-5"
        footer={<div className="flex gap-2"><ActionButton variant="outline" className="flex-1" disabled={busy} onClick={closeDrawer}>Batal</ActionButton><ActionButton variant="primary" className="flex-1" disabled={busy || !payment.cash_account_id || !payment.payment_date || numericAmount(payment.amount) <= 0 || numericAmount(payment.amount) > Number(target?.outstanding_amount ?? 0)} onClick={requestPayment}>Lanjutkan</ActionButton></div>}
      >
        <div className="space-y-4">
          <SearchableSelect label="Akun kas / bank" required value={payment.cash_account_id} options={workspace.cashAccounts} onChange={(value) => setPayment({ ...payment, cash_account_id: value })} placeholder="Pilih akun perusahaan" />
          <DatePicker label="Tanggal pembayaran" value={payment.payment_date} onChange={(value) => setPayment({ ...payment, payment_date: value || '' })} />
          <TextInput label="Nominal dibayar" prefix="Rp" required value={payment.amount} format="thousand" inputMode="numeric" placeholder="0" className="text-right" onChange={(value) => setPayment({ ...payment, amount: value })} />
          <TextInput label="Nomor referensi" value={payment.reference_no} onChange={(value) => setPayment({ ...payment, reference_no: value })} placeholder="Nomor bukti pembayaran" />
          <TextAreaInput label="Keterangan" value={payment.description} onChange={(value) => setPayment({ ...payment, description: String(value) })} placeholder="Keterangan pelunasan (opsional)" />
          {error && <p role="alert" className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-xs text-rose-700">{error}</p>}
        </div>
      </Drawer>

      <BaseModal open={dialog === 'confirm-create'} onClose={() => !busy && setDialog(null)} title="Simpan kewajiban periode?" subtitle={`${selectedType?.name ?? ''} · Masa ${form.period} · ${formatTaxCurrency(numericAmount(form.amount))}`} icon={<FilePlus2 size={19} />} role="alertdialog" size="sm" closeOnEsc={!busy} closeOnOverlay={!busy} footer={<div className="flex gap-2"><ActionButton variant="outline" disabled={busy} onClick={() => setDialog(null)}>Periksa Lagi</ActionButton><ActionButton variant="primary" loading={busy} onClick={() => void saveTax()}>Simpan Kewajiban</ActionButton></div>}>
        <p className="text-sm leading-6 text-[var(--text-soft)]">Pastikan nilai ini sudah direkonsiliasi dengan transaksi sumber dan laporan pajak perusahaan.</p>
      </BaseModal>

      <BaseModal open={dialog === 'confirm-payment'} onClose={() => !busy && setDialog(null)} title="Konfirmasi pelunasan pajak" subtitle={formatTaxCurrency(numericAmount(payment.amount))} icon={<Landmark size={19} />} role="alertdialog" size="sm" closeOnEsc={!busy} closeOnOverlay={!busy} footer={<div className="flex gap-2"><ActionButton variant="outline" disabled={busy} onClick={() => setDialog(null)}>Periksa Lagi</ActionButton><ActionButton variant="primary" loading={busy} onClick={() => void savePayment()}>Catat Pelunasan</ActionButton></div>}>
        <div className="space-y-2 text-sm text-[var(--text-soft)]"><p><b className="text-[var(--fg)]">Jenis:</b> {target?.tax_name}</p><p><b className="text-[var(--fg)]">Masa:</b> {target?.period}</p><p><b className="text-[var(--fg)]">Akun kas:</b> {workspace.cashAccounts.find((account) => account.value === payment.cash_account_id)?.label || '-'}</p><p><b className="text-[var(--fg)]">Tanggal:</b> {formatTaxDate(payment.payment_date)}</p><p>Pembayaran mengurangi sisa kewajiban dan saldo akun kas/bank perusahaan.</p></div>
      </BaseModal>

      <BaseModal open={dialog === 'detail' && Boolean(detail)} onClose={() => { setDialog(null); setDetail(null); }} title={'order_number' in (detail ?? {}) ? 'Detail Pajak Transaksi Unit' : 'Detail Kewajiban Periode'} subtitle={detail && 'order_number' in detail ? `Pesanan ${detail.order_number} · ${detail.unit_name}` : detail && 'tax_name' in detail ? `${detail.tax_name} · Masa ${detail.period}` : undefined} size="md" footer={<ActionButton variant="outline" onClick={() => { setDialog(null); setDetail(null); }}>Tutup</ActionButton>}>
        {detail && 'order_number' in detail ? (
          <div className="space-y-3">
            <Detail label="Company unit" value={detail.unit_name} />
            <Detail label="No. pesanan" value={String(detail.order_number)} />
            <Detail label="Tanggal transaksi" value={formatTaxDate(detail.transaction_date)} />
            <Detail label="Pelanggan" value={detail.customer_name || 'Pelanggan'} />
            <Detail label="Status pesanan" value={detail.order_status || '-'} />
            <Detail label="Status pembayaran" value={displayPaymentStatus(detail.payment_status)} />
            <Detail label="Nilai pesanan" value={formatTaxCurrency(detail.transaction_amount)} />
            <Detail label="Pajak yang tercatat" value={formatTaxCurrency(detail.tax_amount)} highlight />
            <p className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-5 text-amber-800">Nilai ini dibaca dari data pesanan. Sistem belum menyimpan jenis dan tarif pajak pada pesanan ini, jadi angka ini belum diklasifikasikan atau dihitung sebagai nilai setor final.</p>
          </div>
        ) : detail && 'tax_name' in detail ? (
          <div className="space-y-3">
            <Detail label="Jenis pajak" value={`${detail.tax_code} · ${detail.tax_name}`} />
            <Detail label="Kategori / jenis" value={`${detail.tax_category} · ${detail.tax_type}`} />
            <Detail label="Tarif konfigurasi" value={`${detail.tax_rate}%`} />
            <Detail label="Masa pajak" value={detail.period} />
            <Detail label="Jatuh tempo" value={formatTaxDate(detail.due_date)} />
            <Detail label="Dasar pengenaan" value={formatTaxCurrency(detail.tax_base)} />
            <Detail label="Kewajiban" value={formatTaxCurrency(detail.amount)} />
            <Detail label="Sudah dibayar" value={formatTaxCurrency(detail.amount_paid)} />
            <Detail label="Sisa" value={formatTaxCurrency(detail.outstanding_amount)} highlight />
            <Detail label="Status" value={taxStatusLabel(detail.status)} />
            <Detail label="Catatan rekonsiliasi" value={detail.description || '-'} />
            <section className="space-y-3 border-t border-[var(--border-soft)] pt-4">
              <div>
                <h3 className="text-sm font-bold">Riwayat Pelunasan</h3>
                <p className="mt-1 text-xs text-[var(--text-soft)]">Pembayaran yang sudah dibukukan ke kas/bank perusahaan.</p>
              </div>
              {paymentHistoryError ? (
                <EmptyState title="Riwayat belum dapat dimuat" description={paymentHistoryError} variant="compact" />
              ) : !paymentHistoryLoading && paymentHistoryRows.length === 0 ? (
                <EmptyState title="Belum ada pelunasan" description="Pembayaran yang dicatat akan muncul di sini." variant="compact" />
              ) : (
                <DataTable columns={paymentHistoryColumns} data={paymentHistoryRows} loading={paymentHistoryLoading} getRowKey={(row) => row.id} minWidth={850} headerVariant="theme" />
              )}
            </section>
          </div>
        ) : null}
      </BaseModal>

      <BaseModal open={dialog === 'notice'} onClose={() => setDialog(null)} title={notice.title} icon={notice.tone === 'success' ? <CheckCircle2 size={19} /> : <CircleAlert size={19} />} role="alertdialog" size="sm" footer={<ActionButton variant="primary" onClick={() => setDialog(null)}>Mengerti</ActionButton>}>
        <p className={`rounded-xl border px-4 py-3 text-sm ${notice.tone === 'success' ? 'border-emerald-500/20 bg-emerald-500/5 text-emerald-700' : 'border-rose-500/20 bg-rose-500/5 text-rose-700'}`}>{notice.message}</p>
      </BaseModal>
    </div>
  );
}

function Detail({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return <div className="flex items-start justify-between gap-4 border-b border-[var(--border-soft)] pb-2"><span className="text-xs text-[var(--text-soft)]">{label}</span><span className={`max-w-[65%] text-right text-sm font-semibold ${highlight ? 'text-[var(--primary)]' : 'text-[var(--fg)]'}`}>{value}</span></div>;
}
