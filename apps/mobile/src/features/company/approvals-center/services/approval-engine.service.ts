import { apiRequest } from '@/lib/api';
import type { ApprovalRequest, ApprovalRequestDetail, ApprovalStatus } from '../types/approval.types';

function unwrapArray<T>(value: any): T[] {
  const candidates = [value, value?.data, value?.data?.data, value?.requests];
  return candidates.find(Array.isArray) ?? [];
}

export async function fetchApprovalWorkflowRequests(token: string, status?: ApprovalStatus): Promise<ApprovalRequest[]> {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  const response = await apiRequest<any>(`/approval-engine/requests${query}`, token);
  return unwrapArray<ApprovalRequest>(response);
}

export async function fetchApprovalWorkflowRequest(token: string, requestId: string): Promise<ApprovalRequestDetail> {
  const response = await apiRequest<any>(`/approval-engine/request/${encodeURIComponent(requestId)}`, token);
  return (response?.data?.data ?? response?.data ?? response) as ApprovalRequestDetail;
}

export async function processApprovalWorkflowRequest(token: string, requestId: string, action: 'APPROVE' | 'REJECT', note: string) {
  return apiRequest<any>('/approval-engine/process', token, {
    method: 'POST',
    body: JSON.stringify({ request_id: requestId, action, note: note.trim() || null }),
  });
}
