// ============================================================
// apps/web/features/shared/approvals/index.ts
// ============================================================

export { default as ApprovalPage } from "./components/ApprovalPage";
export { default as ApprovalList } from "./components/ApprovalList";
export { default as ApprovalRow } from "./components/ApprovalRow";
export { default as ApprovalDetail } from "./components/ApprovalDetail";
export { default as ApprovalStatus } from "./components/ApprovalStatus";
export { useApprovals } from "./hooks/useApprovals";
export { approvalsService } from "./services/approvals.service";
export * from "./types/approval.types";