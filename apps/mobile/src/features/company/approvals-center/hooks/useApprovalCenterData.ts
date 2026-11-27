import { useCallback, useEffect, useState } from 'react';
import type { ApprovalConfig, ApprovalRequest, ApprovalRequestStats } from '../types/approval.types';
import { fetchCompanyApprovalInbox } from '../services/approval-inbox.service';
import { fetchApprovalWorkflowRequests } from '../services/approval-engine.service';
import { fetchCompanyApprovalConfig, fetchCompanyApprovalRoles } from '../services/approval-config.service';

export type ApprovalCenterSection = 'overview' | 'approval-config' | 'approval-rules' | 'workflow';

export function useApprovalCenterData({ section, token, companyId }: { section: ApprovalCenterSection; token?: string | null; companyId: string }) {
  const [requests, setRequests] = useState<ApprovalRequest[]>([]);
  const [inboxRequests, setInboxRequests] = useState<ApprovalRequest[]>([]);
  const [workflowRequests, setWorkflowRequests] = useState<ApprovalRequest[]>([]);
  const [inboxError, setInboxError] = useState('');
  const [workflowError, setWorkflowError] = useState('');
  const [stats, setStats] = useState<ApprovalRequestStats>();
  const [configs, setConfigs] = useState<ApprovalConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (refresh = false) => {
    if (!token) return;
    refresh ? setRefreshing(true) : setLoading(true);
    setError('');
    try {
      if (section === 'overview') {
        const inbox = await fetchCompanyApprovalInbox(token, 'PENDING');
        setRequests(inbox.requests);
        setInboxRequests(inbox.requests);
        setStats(inbox.stats);
      } else if (section === 'workflow') {
        // Web exposes both the legacy Approval Inbox and the multi-step engine.
        // Load independently so either source remains usable when the other fails.
        const [inboxResult, workflowResult] = await Promise.allSettled([
          fetchCompanyApprovalInbox(token),
          fetchApprovalWorkflowRequests(token),
        ]);
        const nextInbox = inboxResult.status === 'fulfilled' ? inboxResult.value.requests : [];
        const nextWorkflow = workflowResult.status === 'fulfilled' ? workflowResult.value : [];
        setInboxRequests(nextInbox);
        setWorkflowRequests(nextWorkflow);
        setInboxError(inboxResult.status === 'rejected' ? (inboxResult.reason instanceof Error ? inboxResult.reason.message : 'Approval Inbox gagal dimuat.') : '');
        setWorkflowError(workflowResult.status === 'rejected' ? (workflowResult.reason instanceof Error ? workflowResult.reason.message : 'Workflow Approval gagal dimuat.') : '');
        setRequests(nextWorkflow);
        setStats(undefined);
      } else if (companyId) {
        const [items, roles] = await Promise.all([fetchCompanyApprovalConfig(token, companyId), fetchCompanyApprovalRoles(token, companyId)]);
        setConfigs(items.map((item) => ({ ...item, company_roles: roles })));
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Data approval gagal dimuat.');
      if (section === 'overview' || section === 'workflow') setRequests([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [companyId, section, token]);

  useEffect(() => { void load(); }, [load]);
  return { requests, inboxRequests, workflowRequests, inboxError, workflowError, stats, configs, loading, refreshing, error, load };
}
