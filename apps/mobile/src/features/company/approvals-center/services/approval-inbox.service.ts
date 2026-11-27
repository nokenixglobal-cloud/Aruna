import { apiRequest } from '@/lib/api';
import type { ApprovalRequest, ApprovalRequestDetail, ApprovalRequestStats, ApprovalStatus, LegacyApproval } from '../types/approval.types';

function normalizeLegacyApproval(row: LegacyApproval): ApprovalRequest {
  const metadata = row.metadata && typeof row.metadata === 'object' ? row.metadata : {};
  return {
    id: String(row.id),
    company_id: String(row.company_id || ''),
    menu_id: String(row.menu_id || ''),
    entity_type: String(row.entity_type || 'approval'),
    entity_id: String(row.entity_id || row.id),
    requested_by: row.requested_by ?? null,
    requested_by_name: row.requested_by_name ?? null,
    approved_by_name: row.approved_by_name ?? null,
    approved_at: row.approved_at ? String(row.approved_at) : null,
    entity_name: String(row.entity_name || row.nama || metadata.entity_name || metadata.nama || ''),
    status: String(row.status || 'pending').toUpperCase() as ApprovalStatus,
    workflow_mode: 'SEQ',
    current_step: null,
    metadata: {
      ...metadata,
      entity_name: row.entity_name || metadata.entity_name || row.nama || undefined,
      nama: row.nama || metadata.nama || undefined,
      email: row.email || metadata.email || undefined,
      requested_by_name: row.requested_by_name || metadata.requested_by_name || undefined,
      approved_by_name: row.approved_by_name || metadata.approved_by_name || undefined,
    },
    created_at: String(row.created_at || new Date().toISOString()),
    updated_at: row.updated_at ? String(row.updated_at) : undefined,
  };
}

function responseContainer(response: any) {
  const candidates = [response, response?.data, response?.data?.data];
  return candidates.find((item) => item && !Array.isArray(item) && (Array.isArray(item.data) || Array.isArray(item.approvals))) ?? {};
}

export async function fetchCompanyApprovalInbox(token: string, status?: ApprovalStatus) {
  const query = status ? `?status=${encodeURIComponent(status.toLowerCase())}` : '';
  const response = await apiRequest<any>(`/approvals${query}`, token);
  const payload = responseContainer(response);
  const rows: LegacyApproval[] = Array.isArray(payload.data) ? payload.data : Array.isArray(payload.approvals) ? payload.approvals : [];
  const stats = payload.stats && typeof payload.stats === 'object' ? payload.stats : undefined;
  const summary: ApprovalRequestStats | undefined = stats ? {
    pending: Number(stats.pending || 0),
    approved: Number(stats.approved || 0),
    rejected: Number(stats.rejected || 0),
    total: Number(stats.total || 0),
  } : undefined;
  return { requests: rows.map(normalizeLegacyApproval), stats: summary };
}

export async function fetchCompanyApprovalInboxItem(token: string, requestId: string): Promise<ApprovalRequestDetail> {
  const response = await apiRequest<any>(`/approvals/${encodeURIComponent(requestId)}`, token);
  const candidates = [response?.data?.data?.approval, response?.data?.approval, response?.approval, response?.data?.data, response?.data, response];
  const row = candidates.find((item) => item && typeof item === 'object' && item.id) as LegacyApproval | undefined;
  if (!row) throw new Error('Detail pengajuan tidak ditemukan.');
  return { ...normalizeLegacyApproval(row), steps: [] };
}

export async function processCompanyApprovalInboxItem(token: string, requestId: string, action: 'APPROVE' | 'REJECT', note: string) {
  const verb = action === 'APPROVE' ? 'approve' : 'reject';
  return apiRequest<any>(`/approvals/${encodeURIComponent(requestId)}/${verb}`, token, {
    method: 'POST',
    body: JSON.stringify({ note: note.trim() || null }),
  });
}
