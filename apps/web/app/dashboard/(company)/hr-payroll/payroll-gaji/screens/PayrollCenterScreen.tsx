'use client';

import { useState } from 'react';
import { AlertCircle, CalendarDays, CircleDollarSign, Clock3, FileSpreadsheet, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import ActionButton from '@/components/ui/buttons/ActionButton';
import StickyActionCard from '@/components/ui/cards/StickyActionCard';
import SummaryCard from '@/components/ui/cards/SummaryCard';
import PageHeader from '@/components/ui/common/PageHeader';
import DatePicker from '@/components/ui/forms/DatePicker';
import BaseModal from '@/components/modals/BaseModal';
import { PayrollPreviewTable } from '../components/PayrollPreviewTable';
import { usePayrollPreview } from '../hooks/usePayrollPreview';
import { createPayrollDraft } from '../services/payrollService';
import { currentPayrollPeriod, formatHours, formatPayrollPeriod, formatRupiah } from '../utils/payroll';

export function PayrollCenterScreen() {
  const router = useRouter();
  const [period, setPeriod] = useState(currentPayrollPeriod);
  const payroll = usePayrollPreview(period);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const summary = payroll.data?.summary;
  const hasExistingRun = Boolean(payroll.data?.existing_run?.id);
  const canGenerate = Boolean(summary?.employee_count && summary.needs_configuration_count === 0 && !hasExistingRun);

  const generateDraft = async () => {
    setCreating(true);
    setActionError(null);
    try {
      const response = await createPayrollDraft(period);
      setConfirmOpen(false);
      router.push(`/dashboard/hr-payroll/payroll-gaji/${response.data.id}`);
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'Draft payroll gagal dibuat.');
      setConfirmOpen(false);
    } finally {
      setCreating(false);
    }
  };

  const openExisting = () => {
    if (payroll.data?.existing_run?.id) router.push(`/dashboard/hr-payroll/payroll-gaji/${payroll.data.existing_run.id}`);
  };

  return <main className="space-y-5 px-2 pb-32 text-[var(--fg)]">
    <PageHeader title="Payroll & Gaji" subtitle="Hitung dan tinjau draft gaji karyawan berdasarkan template jabatan, kehadiran, dan lembur yang disetujui." icon={<FileSpreadsheet size={22} />} className="mt-5" />

    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <SummaryCard icon={Users} label="Karyawan Aktif" value={summary?.employee_count ?? 0} />
      <SummaryCard icon={CircleDollarSign} label="Estimasi Gaji Bruto" value={formatRupiah(summary?.gross_total ?? 0)} tone="success" />
      <SummaryCard icon={CalendarDays} label="Hari Hadir" value={summary?.attendance_days ?? 0} tone="info" />
      <SummaryCard icon={Clock3} label="Lembur Disetujui" value={formatHours(summary?.approved_overtime_minutes ?? 0)} tone="warning" />
    </div>

    {payroll.error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-[var(--danger)]/20 bg-[var(--danger)]/5 p-3 text-xs text-[var(--danger)]"><AlertCircle size={15} className="mt-0.5 shrink-0" /><span>{payroll.error}</span><button type="button" className="ml-auto font-bold underline" onClick={() => void payroll.reload()}>Muat ulang</button></div>}

    {payroll.data?.summary.needs_configuration_count ? <div className="flex items-start gap-2 rounded-xl border border-[var(--warning)]/20 bg-[var(--warning)]/10 p-3 text-xs text-[var(--fg)]"><AlertCircle size={15} className="mt-0.5 shrink-0 text-[var(--warning)]" /><div><p className="font-semibold">{payroll.data.summary.needs_configuration_count} karyawan perlu dilengkapi</p><p className="mt-1 text-[10px] leading-4 text-[var(--text-soft)]">Karyawan yang belum memiliki jabatan atau template gaji tidak dapat dimasukkan ke draft. Periksa pengaturan gaji jabatan.</p></div></div> : null}

    <section className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--brand-primary-soft)] text-[var(--primary)]"><FileSpreadsheet size={16} /></div><div><h2 className="text-sm font-bold">Preview Payroll</h2><p className="mt-0.5 text-[10px] leading-4 text-[var(--text-soft)]">Tinjau nilai bruto sebelum menyimpan snapshot draft payroll.</p></div></div>
        <div className="w-full sm:max-w-[300px]"><DatePicker label="Periode Payroll" labelClassName="!text-[10px]" selectionMode="month" value={period} onChange={(value) => setPeriod(value ?? currentPayrollPeriod())} icon={<CalendarDays size={16} />} /></div>
      </div>
      <PayrollPreviewTable items={payroll.data?.employees ?? []} loading={payroll.loading} />
    </section>

    <div className="flex items-start gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-3 text-[10px] leading-4 text-[var(--text-soft)]"><CircleDollarSign size={14} className="mt-0.5 shrink-0 text-[var(--primary)]" /><p><strong className="text-[var(--fg)]">Estimasi ini adalah gaji bruto.</strong> Tunjangan kehadiran memakai hari hadir, lembur memakai jam yang disetujui. Nilai pajak ditandai dari template jabatan, tetapi PPh 21 dan pembayaran bersih belum dihitung pada tahap ini.</p></div>

    <StickyActionCard icon={<FileSpreadsheet size={18} />} title={`Payroll ${period ? formatPayrollPeriod(period) : ''}`} description={hasExistingRun ? 'Draft untuk periode ini sudah tersimpan.' : 'Simpan hasil preview sebagai draft untuk ditinjau.'} actionsClassName="sm:min-w-[220px]" actions={hasExistingRun
      ? <ActionButton fullWidth variant="primary" icon={FileSpreadsheet} onClick={openExisting}>Lihat Draft Payroll</ActionButton>
      : <ActionButton fullWidth variant="primary" icon={FileSpreadsheet} loading={creating} disabled={!canGenerate || payroll.loading || creating} onClick={() => setConfirmOpen(true)}>Buat Draft Payroll</ActionButton>} />

    <BaseModal open={confirmOpen} onClose={() => { if (!creating) setConfirmOpen(false); }} title="Buat Draft Payroll?" subtitle={period ? formatPayrollPeriod(period) : ''} icon={<FileSpreadsheet size={20} />} size="sm" closeOnOverlay={!creating} closeOnEsc={!creating} footer={<div className="grid grid-cols-2 gap-2"><ActionButton fullWidth variant="secondary" disabled={creating} onClick={() => setConfirmOpen(false)}>Batal</ActionButton><ActionButton fullWidth variant="primary" loading={creating} disabled={creating} onClick={() => void generateDraft()}>Buat Draft</ActionButton></div>}>
      <div className="space-y-2 text-sm"><p>Draft akan menyimpan snapshot gaji untuk <strong>{summary?.employee_count ?? 0} karyawan</strong>.</p><p className="text-xs text-[var(--text-soft)]">Total bruto: <strong className="text-[var(--fg)]">{formatRupiah(summary?.gross_total ?? 0)}</strong>. Draft dapat ditinjau dari halaman detail payroll.</p></div>
    </BaseModal>

    <BaseModal open={Boolean(actionError)} onClose={() => setActionError(null)} title="Draft payroll gagal dibuat" size="sm" footer={<div className="flex justify-end"><ActionButton variant="primary" onClick={() => setActionError(null)}>Mengerti</ActionButton></div>}><p className="text-sm text-[var(--text-soft)]">{actionError}</p></BaseModal>
  </main>;
}
