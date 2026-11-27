//=======================================================================================
//apps\mobile\src\features\company\employee\requests\services\employee-request.service.ts
//=======================================================================================
import { apiRequest } from '@/lib/api';
import type { CreateEmployeeRequestPayload, EmployeeRequest } from '../types/employee-request.types';

export async function fetchMyEmployeeRequests(token: string): Promise<EmployeeRequest[]> {
  const response = await apiRequest<any>('/company-hrd/employee-requests', token);
  const rows = Array.isArray(response) ? response : Array.isArray(response?.data) ? response.data : [];
  return rows.map((row: any) => ({
    id: String(row.id ?? ''),
    request_type: String(row.request_type ?? 'IZIN'),
    request_date: String(row.request_date ?? ''),
    reason: row.reason == null ? '' : String(row.reason),
    approval_status: String(row.approval_status ?? 'PENDING').toUpperCase(),
    created_at: row.created_at ?? null,
  })).filter((row: EmployeeRequest) => row.id);
}

export function submitEmployeeRequest(token: string, payload: CreateEmployeeRequestPayload) {
  return apiRequest<EmployeeRequest>('/company-hrd/employee-requests', token, { method: 'POST', body: JSON.stringify(payload) });
}
