import type { AttendanceLocation, EmployeeAttendanceRecord } from '../types/attendance';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export async function fetchMyAttendance(params: { date?: string; from?: string; to?: string } = {}): Promise<EmployeeAttendanceRecord[]> {
  const query = new URLSearchParams();
  if (params.date) query.set('date', params.date);
  if (params.from) query.set('from', params.from);
  if (params.to) query.set('to', params.to);
  const response = await fetch(`${API}/company-hrd/absensi/mine${query.size ? `?${query.toString()}` : ''}`, { credentials: 'include', cache: 'no-store' });
  if (!response.ok) throw new Error(await response.text() || `Permintaan gagal (${response.status}).`);
  const payload = await response.json();
  return Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : [];
}

export async function submitCheckIn(location: AttendanceLocation, fotoSelfie: string) {
  return postAttendance('check-in', { ...location, foto_selfie: fotoSelfie, user_agent: navigator.userAgent, input_source: 'web' });
}

export async function submitCheckOut(location: AttendanceLocation, fotoSelfie: string) {
  return postAttendance('check-out', { ...location, foto_selfie: fotoSelfie, user_agent: navigator.userAgent, input_source: 'web' });
}

async function postAttendance(action: 'check-in' | 'check-out', body: Record<string, unknown>) {
  const response = await fetch(`${API}/company-hrd/absensi/${action}`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!response.ok) throw new Error(await response.text() || `Absensi gagal (${response.status}).`);
  return response.json();
}
