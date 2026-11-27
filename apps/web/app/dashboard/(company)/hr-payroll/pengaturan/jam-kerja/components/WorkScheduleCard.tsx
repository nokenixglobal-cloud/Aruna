//================================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\pengaturan\jam-kerja\components\WorkScheduleCard.tsx
//================================================================================================
'use client';

import { Building2, Clock3, PencilLine, Store } from 'lucide-react';
import GlassCard from '@/components/ui/cards/GlassCard';
import ActionButton from '@/components/ui/buttons/ActionButton';
import IconAction from '@/components/ui/buttons/IconAction';
import { WORK_DAYS, type WorkSchedule } from '../types/workSchedule';
import { scheduleDayCount, scheduleHours } from '../utils/workSchedule';

type Props = {
  name: string;
  scope: 'company' | 'unit';
  schedule: WorkSchedule;
  configured: boolean;
  inheritsCompany?: boolean;
  expanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
};

export function WorkScheduleCard({ name, scope, schedule, configured, inheritsCompany = false, expanded, onToggle, onEdit }: Props) {
  const isCompany = scope === 'company';
  const Icon = isCompany ? Building2 : Store;
  const totalShiftDays = scheduleDayCount(schedule);

  return <GlassCard className="space-y-4 p-4 sm:p-5">
    <div className="flex items-start gap-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--brand-primary-soft)] text-[var(--primary)]"><Icon size={19} /></div>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-soft)]">{isCompany ? 'Jadwal default company' : inheritsCompany ? 'Jadwal turunan' : 'Jadwal khusus unit'}</p>
        <h2 className="mt-1 truncate text-base font-bold">{name}</h2>
        <p className="mt-1 text-[11px] text-[var(--text-soft)]">{inheritsCompany ? 'Mengikuti jadwal kerja company' : `${schedule.shifts.length} shift · ${totalShiftDays} hari-shift · ${scheduleHours(schedule).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jam/minggu`}</p>
      </div>
      <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${inheritsCompany ? 'border-[var(--brand-primary)]/20 bg-[var(--brand-primary-soft)] text-[var(--primary)]' : configured ? 'border-[var(--success)]/20 bg-[var(--success)]/10 text-[var(--success)]' : 'border-[var(--border-soft)] bg-[var(--surface)] text-[var(--text-soft)]'}`}>{inheritsCompany ? 'Turunan' : configured ? 'Aktif' : 'Default'}</span>
    </div>

    {expanded && <div className="space-y-2 border-t border-[var(--border-soft)] pt-3">
      {inheritsCompany && <p className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-[var(--primary)]"><Clock3 size={13} /> Jadwal mengikuti pengaturan company.</p>}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] table-fixed border-separate border-spacing-y-1 text-left text-xs">
          <colgroup><col style={{ width: '10%' }} /><col style={{ width: '30%' }} /><col style={{ width: '20%' }} /><col style={{ width: '20%' }} /><col style={{ width: '20%' }} /></colgroup>
          <thead><tr className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-soft)]"><th className="px-2 py-1">No.</th><th className="px-2 py-1">Hari</th>{[0, 1, 2].map((index) => <th key={index} className="px-2 py-1">{schedule.shifts[index]?.name ?? ''}</th>)}</tr></thead>
          <tbody>{WORK_DAYS.map(({ key, label }, index) => <tr key={key} className="bg-[var(--surface-soft)]"><td className="rounded-l-lg px-2 py-2 font-medium text-[var(--text-soft)]">{index + 1}</td><td className="px-2 py-2 font-semibold">{label}</td>{[0, 1, 2].map((shiftIndex) => {
            const shift = schedule.shifts[shiftIndex];
            const day = shift?.days.find((item) => item.day === key);
            return <td key={shiftIndex} className="px-2 py-2 font-semibold tabular-nums">{shift ? day?.enabled ? `${day.start_time}–${day.end_time}` : <span className="font-normal text-[var(--text-soft)]">Libur</span> : null}</td>;
          })}</tr>)}</tbody>
        </table>
      </div>
      <p className="text-[11px] text-[var(--text-soft)]">Toleransi terlambat: <strong className="text-[var(--fg)]">{schedule.grace_period_minutes} menit</strong></p>
    </div>}

    <div className="flex items-center justify-between gap-2 border-t border-[var(--border-soft)] pt-3">
      <ActionButton variant="secondary" size="xs" icon={PencilLine} onClick={onEdit}>Atur Jam Kerja</ActionButton>
      <div className="flex items-center gap-1">
        <span className="text-[11px] font-semibold text-[var(--primary)]">{expanded ? 'Tutup' : 'Detail'}</span>
        <IconAction variant={expanded ? 'chevron-up' : 'chevron-down'} size="sm" title={`${expanded ? 'Tutup' : 'Buka'} jadwal ${name}`} onClick={onToggle} />
      </div>
    </div>
  </GlassCard>;
}
