"use client";

import { CalendarDays } from 'lucide-react';
import GlassCard from '@/components/ui/cards/GlassCard';
import type { EmployeeAttendanceRecord } from '../types/attendance';
import { formatAttendanceDate, formatAttendanceTime } from '../utils/attendance.utils';

export function AttendanceRecordRow({ record }: { record: EmployeeAttendanceRecord }) {
  return <GlassCard className="flex items-center gap-3 p-3">
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><CalendarDays size={16} /></div>
    <div className="min-w-0 flex-1">
      <p className="text-xs font-bold text-[var(--fg)]">{formatAttendanceDate(record.tanggal)}</p>
      <p className="mt-1 text-[10px] text-[var(--text-soft)]">Masuk {formatAttendanceTime(record.jam_masuk)} · Pulang {formatAttendanceTime(record.jam_pulang)}</p>
    </div>
    <span className={`rounded-full px-2 py-1 text-[9px] font-bold ${record.jam_pulang ? 'bg-[var(--success)]/10 text-[var(--success)]' : 'bg-[var(--warning)]/10 text-[var(--warning)]'}`}>{record.jam_pulang ? 'Selesai' : 'Berjalan'}</span>
  </GlassCard>;
}
