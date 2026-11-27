//==================================================================================================
// apps\web\app\dashboard\(company)\keuangan\pengaturan\limit-approval\types\limit-approval.types.ts
//==================================================================================================

export interface LimitApproval {
  id: string;
  role_id: string;
  role_name: string;
  nominal: number;
  keterangan?: string;
  isActive: boolean;
}

export interface LimitApprovalFormData {
  role_id: string;
  nominal: number;
  keterangan: string;
}

export interface CompanyRoleOption {
  id: string;
  name: string;
  is_active: boolean;
  description?: string | null;
  scope_id: string;
  role_id?: string | null;
}

export type LimitApprovalAction =
  | "toggle"
  | "delete";

export interface LimitApprovalActionTarget {
  id: string;
  action: LimitApprovalAction;
  nextStatus?: boolean;
}

export interface CreateLimitApprovalPayload {
  role_id: string;
  nominal: number;
  keterangan?: string;
}

export interface UpdateLimitApprovalPayload {
  role_id?: string;
  nominal?: number;
  keterangan?: string;
  is_active?: boolean;
}
