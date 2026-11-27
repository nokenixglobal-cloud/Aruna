//=======================================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\pengaturan\gaji-karyawan\components\PayrollSettingsCard.tsx
//=======================================================================================================
'use client';

import { BadgeCheck, BriefcaseBusiness, CalendarDays, Clock3, Coins, PencilLine, ReceiptText } from 'lucide-react';
import GlassCard from '@/components/ui/cards/GlassCard';
import ActionButton from '@/components/ui/buttons/ActionButton';
import IconAction from '@/components/ui/buttons/IconAction';
import type { PayrollPosition, PayrollSettings } from '../types/payrollSettings';
import { formatRupiah, getPositionStructure } from '../utils/payrollSettings';

type Props = {
  position: PayrollPosition;
  settings: PayrollSettings;
  configured: boolean;
  expanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
};

export function PayrollSettingsCard({ position, settings, configured, expanded, onToggle, onEdit }: Props) {
  const structure = getPositionStructure(settings, position.id);
  const fixedTotal = structure.base_salary + structure.components.reduce((sum, component) => sum + component.amount, 0);
  return <GlassCard className="space-y-4 p-4 sm:p-5">
    <div className="flex items-start gap-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--brand-primary-soft)] text-[var(--primary)]"><BriefcaseBusiness size={19} /></div>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-soft)]">Template gaji jabatan</p>
        <h2 className="mt-1 truncate text-base font-bold">{position.name}</h2>
        <p className="mt-1 text-[11px] text-[var(--text-soft)]">Pokok {formatRupiah(structure.base_salary)} · {structure.components.length} komponen bulanan · Variabel {structure.variable_allowance.enabled ? 'aktif' : 'nonaktif'}</p>
      </div>
      <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${configured ? 'border-[var(--success)]/20 bg-[var(--success)]/10 text-[var(--success)]' : 'border-[var(--border-soft)] bg-[var(--surface)] text-[var(--text-soft)]'}`}>{configured ? 'Diatur' : 'Belum diatur'}</span>
    </div>
    {expanded && <div className="space-y-3 border-t border-[var(--border-soft)] pt-4">
      <div className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
      <section className="border-b border-[var(--border-soft)] pb-4">
        <div className="flex items-center gap-2.5 pl-14"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--brand-primary-soft)] text-[var(--primary)]"><Coins size={16} /></div><div><h3 className="text-sm font-bold">Gaji Pokok</h3><p className="text-[11px] text-[var(--text-soft)]">Tetap per bulan</p></div></div>
        <div className="mt-2 flex items-center justify-between gap-3 pl-24"><span className="text-xs text-[var(--text-soft)]">Nominal bulanan</span><span className="text-sm font-semibold tabular-nums">{formatRupiah(structure.base_salary)}</span></div>
      </section>

      <section className="border-b border-[var(--border-soft)] pb-4">
        <div className="flex items-center gap-2.5 pl-14"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--brand-primary-soft)] text-[var(--primary)]"><ReceiptText size={16} /></div><div><h3 className="text-sm font-bold">Komponen Bulanan</h3><p className="text-[11px] text-[var(--text-soft)]">{structure.components.length} komponen tetap</p></div></div>
        {!structure.components.length ? <p className="mt-2 pl-24 text-xs text-[var(--text-soft)]">Belum ada komponen tambahan.</p> : <div className="mt-1 divide-y divide-[var(--border-soft)]">{structure.components.map((component) => <div key={component.id} className="flex items-center gap-3 py-2.5 pl-24 text-xs"><span className="min-w-0 flex-1 truncate font-medium">{component.name || 'Komponen belum bernama'}</span><span className="shrink-0 font-semibold tabular-nums">{formatRupiah(component.amount)}</span></div>)}</div>}
      </section>

      <section className="border-b border-[var(--border-soft)] pb-4">
        <div className="flex items-center gap-2.5 pl-14"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--brand-primary-soft)] text-[var(--primary)]"><CalendarDays size={16} /></div><div><h3 className="text-sm font-bold">Tunjangan Variabel</h3><p className="text-[11px] text-[var(--text-soft)]">{structure.variable_allowance.enabled ? 'Mengikuti data aktivitas' : 'Tidak diaktifkan'}</p></div></div>
        {structure.variable_allowance.enabled ? <div className="mt-1 divide-y divide-[var(--border-soft)]"><div className="flex items-center justify-between gap-3 py-2.5 pl-24 text-xs"><span className="font-medium">Kehadiran per hari</span><span className="font-semibold tabular-nums">{formatRupiah(structure.variable_allowance.attendance_daily_rate)}</span></div><div className="flex items-center justify-between gap-3 py-2.5 pl-24 text-xs"><span className="flex items-center gap-1.5 font-medium"><Clock3 size={13} className="text-[var(--text-soft)]" /> Lembur per jam</span><span className="font-semibold tabular-nums">{formatRupiah(structure.variable_allowance.overtime_hourly_rate)}</span></div></div> : <p className="mt-2 pl-24 text-xs text-[var(--text-soft)]">Aktifkan untuk menetapkan tarif kehadiran dan lembur.</p>}
      </section>

      <section>
        <div className="flex items-center gap-2.5 pl-14"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--brand-primary-soft)] text-[var(--primary)]"><BadgeCheck size={16} /></div><div><h3 className="text-sm font-bold">Perlakuan Pajak</h3><p className="text-[11px] text-[var(--text-soft)]">Berlaku untuk penghasilan jabatan</p></div></div>
        <div className="mt-2 pl-24"><span className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-semibold ${structure.taxable ? 'border-[var(--warning)]/25 bg-[var(--warning)]/10 text-[var(--warning)]' : 'border-[var(--border-soft)] bg-[var(--surface)] text-[var(--text-soft)]'}`}>{structure.taxable ? 'Objek Pajak' : 'Non-Objek Pajak'}</span></div>
      </section>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--brand-primary)]/20 bg-[var(--brand-primary-soft)] px-4 py-3"><span className="text-xs font-semibold">Total penghasilan tetap per bulan</span><span className="text-sm font-bold tabular-nums text-[var(--primary)]">{formatRupiah(fixedTotal)}</span></div>
      <p className="pl-14 text-[11px] leading-5 text-[var(--text-soft)]">Tarif variabel dihitung dari data kehadiran dan lembur pada periode payroll.</p>
    </div>}
    <div className="flex items-center justify-between gap-2 border-t border-[var(--border-soft)] pt-3">
      <ActionButton variant="secondary" size="xs" icon={PencilLine} onClick={onEdit}>Atur Gaji Jabatan</ActionButton>
      <div className="flex items-center gap-1"><span className="text-[11px] font-semibold text-[var(--primary)]">{expanded ? 'Tutup' : 'Detail'}</span><IconAction variant={expanded ? 'chevron-up' : 'chevron-down'} size="sm" title={`${expanded ? 'Tutup' : 'Buka'} template ${position.name}`} onClick={onToggle} /></div>
    </div>
  </GlassCard>;
}
