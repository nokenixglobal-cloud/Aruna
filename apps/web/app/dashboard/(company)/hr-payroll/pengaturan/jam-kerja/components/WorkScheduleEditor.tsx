//==================================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\pengaturan\jam-kerja\components\WorkScheduleEditor.tsx
//==================================================================================================
'use client';

import { useState } from 'react';
import { Clock3, Plus } from 'lucide-react';
import ActionButton from '@/components/ui/buttons/ActionButton';
import IconAction from '@/components/ui/buttons/IconAction';
import { WORK_DAYS, type WorkSchedule, type WorkShift } from '../types/workSchedule';
import { appendWorkShift, isWorkScheduleValid, removeWorkShift } from '../utils/workSchedule';

type Props = { value: WorkSchedule; disabled?: boolean; onChange: (value: WorkSchedule) => void };

export function WorkScheduleEditor({ value, disabled = false, onChange }: Props) {
  const [validationVisible, setValidationVisible] = useState(false);

  const updateShiftDay = (shiftKey: WorkShift['key'], dayKey: string, patch: Partial<WorkShift['days'][number]>) => {
    onChange({ ...value, shifts: value.shifts.map((shift) => shift.key === shiftKey ? { ...shift, days: shift.days.map((day) => day.day === dayKey ? { ...day, ...patch } : day) } : shift) });
  };

  const addShift = () => {
    setValidationVisible(true);
    onChange(appendWorkShift(value));
  };

  const scheduleValid = isWorkScheduleValid(value);

  return <div className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="space-y-1.5 text-[10px] font-semibold text-[var(--text-soft)]">
        Toleransi keterlambatan
        <div className="flex h-10 items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3">
          <Clock3 size={14} className="text-[var(--brand-primary)]" />
          <input type="number" min={0} max={180} step={1} value={value.grace_period_minutes} disabled={disabled} onChange={(event) => onChange({ ...value, grace_period_minutes: Number(event.target.value) })} className="min-w-0 flex-1 bg-transparent text-xs text-[var(--fg)] outline-none disabled:opacity-60" />
          <span className="text-[10px]">menit</span>
        </div>
      </label>
      <div className="flex items-end rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-2.5 text-[10px] leading-4 text-[var(--text-soft)]">
        Isi jam untuk setiap hari pada shift ini. Waktu memakai format 24 jam; shift malam boleh selesai keesokan hari.
      </div>
    </div>

    <div className="space-y-3">
      {value.shifts.map((shift, shiftIndex) => {
        const hasActiveDays = shift.days.some((day) => day.enabled);
        return <section key={shift.key} className="space-y-2.5 rounded-xl border border-[var(--border-soft)] bg-[var(--surface)] p-3">
          <header className="flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-primary-soft)] text-xs font-bold text-[var(--primary)]">{shiftIndex + 1}</span>
            <div className="min-w-0 flex-1"><h3 className="text-xs font-bold">{shift.name}</h3><p className="text-[9px] text-[var(--text-soft)]">{hasActiveDays ? `${shift.days.filter((day) => day.enabled).length} hari kerja` : 'Pilih hari kerja untuk shift ini'}</p></div>
            {shiftIndex > 0 && <IconAction variant="delete" size="sm" title={`Hapus ${shift.name}`} disabled={disabled} onClick={() => onChange(removeWorkShift(value, shift.key))} />}
          </header>

          <div className="grid grid-cols-[minmax(76px,0.8fr)_minmax(88px,1fr)_minmax(88px,1fr)] gap-1.5 px-2 text-[9px] font-semibold text-[var(--text-soft)]"><span>Hari</span><span>Mulai</span><span>Selesai</span></div>
          <div className="space-y-1.5">
            {WORK_DAYS.map(({ key, label }) => {
              const day = shift.days.find((item) => item.day === key)!;
              return <div key={key} className={`grid grid-cols-[minmax(76px,0.8fr)_minmax(88px,1fr)_minmax(88px,1fr)] items-center gap-1.5 rounded-lg border px-2 py-2 ${day.enabled ? 'border-[var(--border-soft)] bg-[var(--surface-soft)]' : 'border-transparent bg-[var(--surface-soft)]/60'}`}>
                <label className="flex min-w-0 items-center gap-1.5 text-[10px] font-semibold"><input type="checkbox" checked={day.enabled} disabled={disabled} onChange={(event) => updateShiftDay(shift.key, key, { enabled: event.target.checked })} className="h-3.5 w-3.5 shrink-0 accent-[var(--brand-primary)]" /><span className="truncate">{label}</span></label>
                {day.enabled ? <>
                  <input aria-label={`${shift.name}, ${label}, jam mulai`} type="time" value={day.start_time} disabled={disabled} onChange={(event) => updateShiftDay(shift.key, key, { start_time: event.target.value })} className="h-8 min-w-0 w-full rounded-lg border border-[var(--border-soft)] bg-[var(--surface)] px-1.5 text-[10px] text-[var(--fg)] outline-none focus:border-[var(--brand-primary)] disabled:opacity-60" />
                  <input aria-label={`${shift.name}, ${label}, jam selesai`} type="time" value={day.end_time} disabled={disabled} onChange={(event) => updateShiftDay(shift.key, key, { end_time: event.target.value })} className="h-8 min-w-0 w-full rounded-lg border border-[var(--border-soft)] bg-[var(--surface)] px-1.5 text-[10px] text-[var(--fg)] outline-none focus:border-[var(--brand-primary)] disabled:opacity-60" />
                </> : <span className="col-span-2 pl-2 text-[10px] text-[var(--text-soft)]">Libur</span>}
              </div>;
            })}
          </div>
          {validationVisible && !hasActiveDays && <p className="text-[10px] text-[var(--danger)]">Aktifkan setidaknya satu hari kerja.</p>}
        </section>;
      })}
    </div>

    {value.shifts.length < 3 ? <ActionButton variant="outline" size="sm" icon={Plus} disabled={disabled} onClick={addShift}>Tambah Shift {value.shifts.length + 1}</ActionButton> : <p className="text-[10px] text-[var(--text-soft)]">Maksimal tiga shift per lingkup jadwal.</p>}
    {validationVisible && !scheduleValid && value.shifts.some((shift) => shift.days.some((day) => day.enabled && (!day.start_time || !day.end_time || day.start_time === day.end_time))) && <p className="text-[10px] text-[var(--danger)]">Lengkapi jam mulai dan selesai untuk setiap hari kerja yang aktif.</p>}
  </div>;
}
