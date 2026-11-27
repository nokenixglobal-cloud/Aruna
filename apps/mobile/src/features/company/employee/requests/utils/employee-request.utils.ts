//==================================================================================
//apps\mobile\src\features\company\employee\requests\utils\employee-request.utils.ts
//==================================================================================
import type { EmployeeRequest, EmployeeRequestStatus, EmployeeRequestType } from '../types/employee-request.types';

export const REQUEST_TYPE_OPTIONS: Array<{ value: EmployeeRequestType; label: string; description: string }> = [
  { value: 'CUTI', label: 'Cuti', description: 'Pengajuan cuti pada tanggal yang dipilih.' },
  { value: 'IZIN', label: 'Izin', description: 'Pengajuan izin tidak masuk atau meninggalkan pekerjaan.' },
  { value: 'OVERTIME', label: 'Lembur', description: 'Pengajuan pekerjaan di luar jam kerja.' },
];

export const REQUEST_STATUS_OPTIONS: Array<{ value: 'ALL' | EmployeeRequestStatus; label: string }> = [
  { value: 'ALL', label: 'Semua' },
  { value: 'PENDING', label: 'Menunggu' },
  { value: 'APPROVED', label: 'Disetujui' },
  { value: 'REJECTED', label: 'Ditolak' },
];

export function normalizeRequestStatus(value?: string | null): EmployeeRequestStatus {
  const status = String(value ?? 'PENDING').toUpperCase();
  if (status === 'APPROVED' || status === 'REJECTED') return status;
  return 'PENDING';
}

export function filterEmployeeRequests(items: EmployeeRequest[], status: 'ALL' | EmployeeRequestStatus) {
  return status === 'ALL' ? items : items.filter((item) => normalizeRequestStatus(item.approval_status) === status);
}

export function formatRequestDate(value?: string | null) {
  if (!value) return '—';
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function getRequestTypeLabel(value?: string | null) {
  return REQUEST_TYPE_OPTIONS.find((item) => item.value === String(value ?? '').toUpperCase())?.label ?? value ?? 'Pengajuan';
}

export function formatClockInput(value: string) {
  let digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 2 && Number(digits.slice(0, 2)) > 23) digits = digits.slice(0, 1);
  if (digits.length === 4 && Number(digits.slice(2, 4)) > 59) digits = digits.slice(0, 3);
  return digits.length > 2 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : digits;
}

export function isValidClockInput(value: string) {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  return Boolean(match && Number(match[1]) <= 23 && Number(match[2]) <= 59);
}

export function clockInputToMinutes(value: string) {
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
}
