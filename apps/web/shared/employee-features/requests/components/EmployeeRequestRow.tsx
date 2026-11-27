"use client";

import { CalendarDays } from 'lucide-react';
import GlassCard from '@/components/ui/cards/GlassCard';
import type { EmployeeRequest } from '../types/employee-request';
import { formatRequestDate, normalizeRequestStatus, requestTypeLabel } from '../utils/employee-request.utils';

const STATUS_STYLE = {
  PENDING: 'bg-[var(--warning)]/10 text-[var(--warning)]',
  APPROVED: 'bg-[var(--success)]/10 text-[var(--success)]',
  REJECTED: 'bg-[var(--danger)]/10 text-[var(--danger)]',
};
const STATUS_LABEL = { PENDING: 'Menunggu', APPROVED: 'Disetujui', REJECTED: 'Ditolak' };

export function EmployeeRequestRow({ item }: { item: EmployeeRequest }) {
  const status = normalizeRequestStatus(item.approval_status);
  return <GlassCard className="flex items-start gap-3 p-3">
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><CalendarDays size={16} /></div>
    <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-xs font-bold">{requestTypeLabel(item.request_type)}</h3><span className={`rounded-full px-2 py-1 text-[9px] font-bold ${STATUS_STYLE[status]}`}>{STATUS_LABEL[status]}</span></div><p className="mt-1 text-[10px] text-[var(--text-soft)]">{formatRequestDate(item.request_date)}</p>{item.reason && <p className="mt-2 text-xs leading-5 text-[var(--text-soft)]">{item.reason}</p>}</div>
  </GlassCard>;
}
