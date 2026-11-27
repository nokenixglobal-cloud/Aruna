//==========================================================================
// apps\web\shared\unit-features\Timeline\types\production-timeline.types.ts
//==========================================================================

export type ProductionTimelineMode = "TENANT" | "UNIT";

export type ProductionTimelineScope =
  | { mode: "TENANT"; tenantId: string; unitUuid?: never }
  | { mode: "UNIT"; unitUuid: string; tenantId?: never };

export type ProductionTimelineProps = ProductionTimelineScope;

export type ProductionStatus =
  | "queue"
  | "process"
  | "qc"
  | "packing"
  | "done";

export type ProductionTimelineRow = {
  order_item_id: string;
  order_id: string;
  order_number: string;
  customer_name: string;
  source: "marketplace" | "dashboard" | "unknown";
  payment_status?: string | null;
  product_type: string;
  production_pic?: string;
  product_name: string;
  quantity: number | string;
  production_status: string;
  pickup_date?: string;
  pickup_time?: string;
  created_at?: string;
  production_started_at?: string;
  qc_checked_at?: string;
  packed_at?: string;
  production_finished_at?: string;
};
