/** Compatibility barrel for route screens while service calls stay grouped by domain. */
export { fetchCompanyApprovalInbox, fetchCompanyApprovalInboxItem, processCompanyApprovalInboxItem } from './approval-inbox.service';
export { fetchApprovalWorkflowRequests, fetchApprovalWorkflowRequest, processApprovalWorkflowRequest } from './approval-engine.service';
export { fetchCompanyApprovalConfig, fetchCompanyApprovalRoles, saveCompanyApprovalConfig } from './approval-config.service';
export { fetchApprovalDomainData } from './approval-domain.service';
export type { ApprovalCompanyRole, ApprovalConfig, ApprovalRequest, ApprovalRequestDetail, ApprovalRequestStats, ApprovalStatus } from '../types/approval.types';
