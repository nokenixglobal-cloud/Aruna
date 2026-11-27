//=======================================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\pengaturan\gaji-karyawan\services\payrollSettingsService.ts
//=======================================================================================================
import type { PayrollSettings, PayrollSettingsResponse } from '../types/payrollSettings';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function request(path: string, init?: RequestInit) {
  const response = await fetch(`${API}/company-hrd/payroll-settings${path}`, {
    ...init,
    credentials: 'include',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(payload?.message || 'Pengaturan gaji gagal dimuat.');
  return payload;
}

export async function fetchPayrollSettings(): Promise<PayrollSettingsResponse> {
  const payload = await request('');
  return (payload?.data ?? payload) as PayrollSettingsResponse;
}

export async function saveCompanyPayrollSettings(settings: PayrollSettings) {
  return request('/company', { method: 'PUT', body: JSON.stringify(settings) });
}
