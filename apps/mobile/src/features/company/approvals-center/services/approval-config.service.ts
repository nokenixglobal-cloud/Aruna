import { apiRequest } from '@/lib/api';
import type { ApprovalCompanyRole, ApprovalConfig } from '../types/approval.types';

function unwrapArray<T>(value: any): T[] {
  const candidates = [value, value?.data, value?.data?.data, value?.configs, value?.data?.configs];
  return candidates.find(Array.isArray) ?? [];
}

export async function fetchCompanyApprovalConfig(token: string, companyId: string): Promise<ApprovalConfig[]> {
  const response = await apiRequest<any>(`/company/${encodeURIComponent(companyId)}/approval-config`, token);
  return unwrapArray<ApprovalConfig>(response);
}

export async function fetchCompanyApprovalRoles(token: string, companyId: string): Promise<ApprovalCompanyRole[]> {
  const response = await apiRequest<any>(`/company/${encodeURIComponent(companyId)}/approval-config/roles`, token);
  return unwrapArray<ApprovalCompanyRole>(response);
}

export async function saveCompanyApprovalConfig(token: string, companyId: string, config: {
  menu_id: string;
  need_approval: boolean;
  workflow_mode: 'SEQ' | 'PAR';
  workflow_steps: Array<{ role_id: string; step_order: number }>;
}) {
  return apiRequest<any>(`/company/${encodeURIComponent(companyId)}/approval-config`, token, {
    method: 'PUT',
    body: JSON.stringify(config),
  });
}
