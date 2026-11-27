//===================================================================================
//apps\mobile\src\features\company\employee\attendance\services\attendance.service.ts
//===================================================================================
import { apiRequest } from '@/lib/api';
import type { AttendanceLocation, AttendanceResponse, EmployeeAttendanceRecord } from '../types/attendance.types';

function rowsOf(payload: AttendanceResponse): EmployeeAttendanceRecord[] {
  if (Array.isArray(payload)) return payload;
  return Array.isArray(payload?.data) ? payload.data : [];
}

export async function fetchMyAttendance(token: string, params: { date?: string; from?: string; to?: string } = {}) {
  const query = new URLSearchParams();
  if (params.date) query.set('date', params.date);
  if (params.from) query.set('from', params.from);
  if (params.to) query.set('to', params.to);
  const suffix = query.size ? `?${query.toString()}` : '';
  return rowsOf(await apiRequest<AttendanceResponse>(`/company-hrd/absensi/mine${suffix}`, token));
}

export function submitCheckIn(token: string, location: AttendanceLocation, fotoSelfie: string) {
  return apiRequest<{ message?: string }>('/company-hrd/absensi/check-in', token, {
    method: 'POST',
    body: JSON.stringify({ ...location, foto_selfie: fotoSelfie, user_agent: 'Aruna Mobile', input_source: 'mobile' }),
  });
}

export function submitCheckOut(token: string, location: AttendanceLocation, fotoSelfie: string) {
  return apiRequest<{ message?: string }>('/company-hrd/absensi/check-out', token, {
    method: 'POST',
    body: JSON.stringify({ ...location, foto_selfie: fotoSelfie, user_agent: 'Aruna Mobile', input_source: 'mobile' }),
  });
}
