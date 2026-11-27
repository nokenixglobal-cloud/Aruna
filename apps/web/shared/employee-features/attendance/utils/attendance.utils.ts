import type { EmployeeAttendanceRecord } from '../types/attendance';

export function getUtcDateOnly(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function getStartOfUtcMonth(date = new Date()) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1)).toISOString().slice(0, 10);
}

export function formatAttendanceDate(value?: string | null) {
  if (!value) return '—';
  const parsed = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatAttendanceTime(value?: string | null) {
  if (!value) return '—';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value.slice(0, 5) : parsed.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function hasCheckedOut(record?: EmployeeAttendanceRecord | null) {
  return Boolean(record?.jam_pulang);
}
