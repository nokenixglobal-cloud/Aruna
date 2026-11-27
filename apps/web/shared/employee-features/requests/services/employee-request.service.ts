import type { CreateEmployeeRequestPayload, CreateEmployeeRequestResult, EmployeeRequest } from '../types/employee-request';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export async function fetchMyEmployeeRequests(): Promise<EmployeeRequest[]> {
  const response = await fetch(`${API}/company-hrd/employee-requests`, { credentials: 'include', cache: 'no-store' });
  if (!response.ok) throw new Error(await response.text() || `Permintaan gagal (${response.status}).`);
  const payload = await response.json();
  const rows = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : [];
  return rows.map((row: any) => ({
    id: String(row.id ?? ''),
    request_type: String(row.request_type ?? 'IZIN'),
    request_date: String(row.request_date ?? ''),
    reason: row.reason == null ? '' : String(row.reason),
    approval_status: String(row.approval_status ?? 'PENDING').toUpperCase(),
    created_at: row.created_at ?? null,
  })).filter((row: EmployeeRequest) => row.id);
}

export async function createEmployeeRequest(payload: CreateEmployeeRequestPayload): Promise<CreateEmployeeRequestResult> {
  const response = await fetch(`${API}/company-hrd/employee-requests`, {
    method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error(await response.text() || `Pengajuan gagal (${response.status}).`);
  return response.json();
}
