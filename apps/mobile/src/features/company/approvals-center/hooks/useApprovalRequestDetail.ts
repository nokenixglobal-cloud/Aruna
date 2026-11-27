import { useCallback, useEffect, useState } from 'react';
import type { ApprovalDetailSource, ApprovalRequestDetail } from '../types/approval.types';
import { fetchCompanyApprovalInboxItem } from '../services/approval-inbox.service';
import { fetchApprovalWorkflowRequest } from '../services/approval-engine.service';
import { fetchApprovalDomainData } from '../services/approval-domain.service';

export function useApprovalRequestDetail({ token, requestId, source }: { token?: string | null; requestId?: string; source: ApprovalDetailSource }) {
  const [request, setRequest] = useState<ApprovalRequestDetail | null>(null);
  const [domainData, setDomainData] = useState<Record<string, any> | null>(null);
  const [domainError, setDomainError] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!token || !requestId) return;
    setLoading(true);
    setError('');
    setDomainError('');
    try {
      const detail = source === 'inbox'
        ? await fetchCompanyApprovalInboxItem(token, requestId)
        : await fetchApprovalWorkflowRequest(token, requestId);
      setRequest(detail);
      setDomainData(null);
      try {
        const domain = await fetchApprovalDomainData(token, detail.entity_type, detail.entity_id);
        setDomainData(domain);
      } catch (cause) {
        setDomainError(cause instanceof Error ? cause.message : 'Detail data pengajuan tidak dapat dimuat.');
      }
    } catch (cause) {
      setRequest(null);
      setError(cause instanceof Error ? cause.message : 'Detail persetujuan gagal dimuat.');
    } finally {
      setLoading(false);
    }
  }, [requestId, source, token]);

  useEffect(() => { void load(); }, [load]);
  return { request, domainData, domainError, loading, error, reload: load };
}
