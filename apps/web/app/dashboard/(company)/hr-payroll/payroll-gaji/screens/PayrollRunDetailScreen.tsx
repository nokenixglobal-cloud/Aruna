'use client';

import { useState } from 'react';
import { ArrowLeft, CalendarDays, CircleDollarSign, Clock3, Eye, FileSpreadsheet, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useDashboard } from '@/app/dashboard/_core';
import ActionButton from '@/components/ui/buttons/ActionButton';
import SummaryCard from '@/components/ui/cards/SummaryCard';
import PageHeader from '@/components/ui/common/PageHeader';
import BaseModal from '@/components/modals/BaseModal';
import { PayrollRunItemsTable } from '../components/PayrollRunItemsTable';
import { usePayrollRun } from '../hooks/usePayrollRun';
import type { PayrollRunItem } from '../types/payroll';
import { formatHours, formatPayrollPeriod, formatRupiah } from '../utils/payroll';

type Props = { runId: string };

export function PayrollRunDetailScreen({ runId }: Props) {
  const router = useRouter();
  const { company } = useDashboard();
  const payroll = usePayrollRun(runId);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const run = payroll.data;
  const period = run?.period_start?.slice(0, 7) ?? '';
  const attendanceDays = run?.items.reduce((sum, item) => sum + item.attendance_days, 0) ?? 0;
  const overtimeMinutes = run?.items.reduce((sum, item) => sum + item.approved_overtime_minutes, 0) ?? 0;

  const openPayslipPreview = async (item: PayrollRunItem) => {
    if (!period) return;
    const pdfTab = window.open('', '_blank');
    if (!pdfTab) {
      setPreviewError('Tab pratinjau diblokir browser. Izinkan pop-up untuk aplikasi ini, lalu coba lagi.');
      return;
    }

    pdfTab.document.open();
    pdfTab.document.write('<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Menyiapkan slip gaji</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f6fa;color:#243b67;font:500 14px Arial,sans-serif}.loading{padding:24px 30px;border:1px solid #e1e7f0;border-radius:16px;background:#fff;box-shadow:0 12px 32px #243b6714}.dot{display:inline-block;width:7px;height:7px;margin-right:10px;border-radius:50%;background:#537bb5}</style></head><body><div class="loading"><span class="dot"></span>Menyiapkan pratinjau slip gaji PDF…</div></body></html>');
    pdfTab.document.close();
    try {
      const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api').replace(/\/api\/?$/i, '');
      const rawLogo = company?.company_logo?.trim();
      const companyLogoUrl = rawLogo
        ? rawLogo.startsWith('http') ? rawLogo : `${apiBase}/uploads/company-logo/${rawLogo}`
        : null;
      const { createPayrollSlipPdf } = await import('../utils/payrollSlipPdf');
      const pdf = await createPayrollSlipPdf({
        item,
        period,
        companyName: company?.company_name || 'Company',
        companyTagline: company?.tagline,
        companyLogoUrl,
      });
      const pdfUrl = URL.createObjectURL(pdf);
      pdfTab.location.href = pdfUrl;
      window.setTimeout(() => URL.revokeObjectURL(pdfUrl), 10 * 60 * 1000);
    } catch {
      pdfTab.close();
      setPreviewError('Slip PDF gagal dibuat. Silakan coba lagi.');
    }
  };

  return <main className="space-y-5 px-2 pb-24 text-[var(--fg)]">
    <PageHeader title="Detail Draft Payroll" subtitle={period ? formatPayrollPeriod(period) : 'Tinjau snapshot penggajian karyawan.'} icon={<FileSpreadsheet size={22} />} className="mt-5" actions={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.push('/dashboard/hr-payroll/payroll-gaji')}>Kembali</ActionButton>} />

    {payroll.error && <div role="alert" className="rounded-xl border border-[var(--danger)]/20 bg-[var(--danger)]/5 p-3 text-xs text-[var(--danger)]"><p>{payroll.error}</p><button type="button" className="mt-2 font-bold underline" onClick={() => void payroll.reload()}>Muat ulang</button></div>}
    {payroll.loading && <p className="py-8 text-center text-xs text-[var(--text-soft)]">Memuat detail draft payroll…</p>}
    {run && <>
      <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-3"><div><p className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-soft)]">Status</p><p className="mt-1 text-sm font-semibold">Payroll {formatPayrollPeriod(period)}</p></div><span className="rounded-full border border-[var(--warning)]/20 bg-[var(--warning)]/10 px-3 py-1 text-[10px] font-bold capitalize text-[var(--warning)]">{run.status}</span></div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <SummaryCard icon={Users} label="Karyawan" value={run.employee_count} />
        <SummaryCard icon={CircleDollarSign} label="Total Bruto" value={formatRupiah(run.gross_total)} tone="success" />
        <SummaryCard icon={CalendarDays} label="Hari Hadir" value={attendanceDays} tone="info" />
        <SummaryCard icon={Clock3} label="Lembur Disetujui" value={formatHours(overtimeMinutes)} tone="warning" />
      </div>

      <section className="space-y-3"><div><h2 className="text-sm font-bold">Rincian Gaji per Karyawan</h2><p className="mt-0.5 text-[10px] text-[var(--text-soft)]">Ketuk baris karyawan untuk membuka pratinjau slip gaji PDF.</p></div><PayrollRunItemsTable items={run.items} onSelect={(item) => void openPayslipPreview(item)} /></section>

      <div className="flex items-start gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-3 text-[10px] leading-4 text-[var(--text-soft)]"><CircleDollarSign size={14} className="mt-0.5 shrink-0 text-[var(--primary)]" /><p>Ini adalah snapshot <strong className="text-[var(--fg)]">gaji bruto</strong> pada saat draft dibuat. PPh 21 dan gaji bersih belum dihitung; angka pada draft tidak berubah ketika absensi atau template jabatan berubah.</p></div>
    </>}

    <BaseModal open={Boolean(previewError)} onClose={() => setPreviewError(null)} title="Pratinjau slip gaji" size="sm" footer={<div className="flex justify-end"><ActionButton variant="primary" onClick={() => setPreviewError(null)}>Mengerti</ActionButton></div>}><p className="text-sm text-[var(--text-soft)]">{previewError}</p></BaseModal>
  </main>;
}
