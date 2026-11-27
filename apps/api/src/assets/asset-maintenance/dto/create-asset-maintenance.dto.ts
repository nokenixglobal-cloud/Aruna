export class CreateAssetMaintenanceDto {
  asset_id: string;
  maintenance_type: "preventive" | "corrective";
  title: string;
  description?: string;
  scheduled_date: string;
  assigned_to?: string;
  estimated_cost?: number;
}
