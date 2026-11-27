//==============================================================================
//apps\mobile\src\features\company\employee\attendance\utils\attendance.utils.ts
//==============================================================================
import type { EmployeeAttendanceRecord } from '../types/attendance.types';

export function getUtcDateOnly(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function getStartOfUtcMonth(date = new Date()): string {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1)).toISOString().slice(0, 10);
}

export function formatAttendanceDate(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatAttendanceTime(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 5);
  return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function hasCheckedOut(record?: EmployeeAttendanceRecord | null): boolean {
  return Boolean(record?.jam_pulang);
}
