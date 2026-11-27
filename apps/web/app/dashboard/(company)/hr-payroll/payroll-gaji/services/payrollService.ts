import type { PayrollPreviewResponse, PayrollRunResponse } from '../types/payroll';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function request(path: string, init?: RequestInit) {
  const response = await fetch(`${API}/company-hrd/payroll${path}`, {
    ...init,
    credentials: 'include',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(payload?.message || 'Data payroll gagal dimuat.');
  return payload;
}

export async function fetchPayrollPreview(period: string) {
  return request(`/preview?period=${encodeURIComponent(period)}`) as Promise<PayrollPreviewResponse>;
}

export async function createPayrollDraft(period: string) {
  return request('/draft', { method: 'POST', body: JSON.stringify({ period }) }) as Promise<{ data: { id: string; period: string; status: string } }>;
}

export async function fetchPayrollRun(runId: string) {
  return request(`/runs/${encodeURIComponent(runId)}`) as Promise<PayrollRunResponse>;
}
