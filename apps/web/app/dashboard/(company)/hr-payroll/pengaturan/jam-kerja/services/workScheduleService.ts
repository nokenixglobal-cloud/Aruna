//================================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\pengaturan\jam-kerja\services\workScheduleService.ts
//================================================================================================
import type { WorkSchedule, WorkScheduleResponse } from '../types/workSchedule';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function request(path: string, init?: RequestInit) {
  const response = await fetch(`${API}/company-hrd/work-schedules${path}`, {
    ...init,
    credentials: 'include',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(payload?.message || 'Pengaturan jam kerja gagal dimuat.');
  return payload;
}

export async function fetchWorkSchedules(): Promise<WorkScheduleResponse> {
  const payload = await request('');
  return (payload?.data ?? payload) as WorkScheduleResponse;
}

export async function saveCompanyWorkSchedule(schedule: WorkSchedule) {
  return request('/company', { method: 'PUT', body: JSON.stringify({ schedule }) });
}

export async function saveUnitWorkSchedule(unitUuid: string, schedule: WorkSchedule) {
  return request(`/units/${encodeURIComponent(unitUuid)}`, { method: 'PUT', body: JSON.stringify({ schedule, inherits_company: false }) });
}

export async function inheritCompanyWorkSchedule(unitUuid: string) {
  return request(`/units/${encodeURIComponent(unitUuid)}`, { method: 'PUT', body: JSON.stringify({ inherits_company: true }) });
}
