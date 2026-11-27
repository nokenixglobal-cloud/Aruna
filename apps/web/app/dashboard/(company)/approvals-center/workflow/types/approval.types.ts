//=========================================================================
// apps\web\app\dashboard\(company)\approvals-center\workflow\types\approval.types.ts
//=========================================================================

export type ApprovalStatus =
  | "pending"
  | "approved"
  | "rejected";

export type Approval = {
  id: string;
  company_id: string;
  entity_type: string;
  entity_id: string;

  entity_name?: string | null;

  status: ApprovalStatus;

  requested_by?: string | null;
  approved_by?: string | null;

  requested_by_name?: string | null;
  requested_by_email?: string | null;
  approved_by_name?: string | null;

  created_at: string;
  approved_at?: string | null;
  note?: string | null;
  business_data?: {
    action?: string;
    status?: string;
    manpower_name?: string | null;
    email?: string | null;
    jabatan_name?: string | null;
    company_role_name?: string | null;
    permissions?: string[] | {
      company?: string[];
      units?: Array<{ unit_id: string; unit_name?: string; permission_keys: string[] }>;
    } | null;
  } | null;
  nama?: string | null;
};

export type AssetMaintenanceApprovalDetail = {
  id: string;
  maintenance_type: "preventive" | "corrective";
  title: string;
  description?: string | null;
  scheduled_date: string;
  assigned_to?: string | null;
  estimated_cost: number | string;
  asset?: {
    nama_aset?: string | null;
    kategori?: { name?: string | null } | null;
  } | null;
};
