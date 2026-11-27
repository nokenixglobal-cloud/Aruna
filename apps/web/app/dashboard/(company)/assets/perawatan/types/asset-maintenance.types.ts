export type MaintenanceType = "preventive" | "corrective";
export type MaintenanceStatus = "draft" | "pending_approval" | "approved" | "rejected" | "scheduled" | "in_progress" | "completed" | "cancelled";

export type MaintenanceAsset = {
  id: string;
  nama_aset: string;
  nilai_perolehan?: number | string;
  kategori?: { name?: string } | null;
};

export type AssetMaintenance = {
  id: string;
  company_id: string;
  asset_id: string;
  asset?: MaintenanceAsset | null;
  maintenance_type: MaintenanceType;
  title: string;
  description?: string | null;
  scheduled_date: string;
  assigned_to?: string | null;
  estimated_cost: number | string;
  actual_cost?: number | string | null;
  started_date?: string | null;
  completed_date?: string | null;
  completion_note?: string | null;
  capital_review_required: boolean;
  status: MaintenanceStatus;
  created_at: string;
};

export type CreateMaintenancePayload = {
  asset_id: string;
  maintenance_type: MaintenanceType;
  title: string;
  description?: string;
  scheduled_date: string;
  assigned_to?: string;
  estimated_cost: number;
};

export type CreateMaintenanceResult = AssetMaintenance & {
  approval_required: boolean;
};

export type CompleteMaintenancePayload = {
  actual_cost: number;
  completed_date: string;
  completion_note?: string;
  capital_review_required: boolean;
};

export type MaintenanceTableRow = AssetMaintenance & {
  rowNumber: number;
  assetName: string;
  scheduledLabel: string;
};
