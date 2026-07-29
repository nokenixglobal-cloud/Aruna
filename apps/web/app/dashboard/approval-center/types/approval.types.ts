//========================================================================
// D:\aruna\apps\web\app\dashboard\approval-center\types\approval.types.ts
//========================================================================

export type Approval = {
  id: string;
  company_id: string;
  entity_type: string;
  entity_id: string;
  status: "pending" | "approved" | "rejected";

  requested_by?: string | null;
  approved_by?: string | null;

  // ✅ TAMBAHKAN INI
  requested_by_name?: string | null;
  approved_by_name?: string | null;

  created_at: string;
  approved_at?: string | null;
  note?: string | null;
};