//========================================================================
// apps\web\shared\unit-features\proses-produksi\types\production.types.ts
//========================================================================

export type ProductionMode = "TENANT" | "UNIT";

export type ProductionStatus = "queue" | "process" | "qc" | "packing" | "done";

export type ProductionContext =
  | { mode: "TENANT"; entityId: string }
  | { mode: "UNIT"; entityId: string };

export type ProductionApiItem = {
  id: string;
  name?: string | null;
  quantity?: number | string | null;
  unit_name?: string | null;
  production_status?: string | null;
  production_pic?: string | null;
  qc_status?: string | null;
  packing_status?: string | null;
  production_deadline?: string | null;
  production_started_at?: string | null;
  production_finished_at?: string | null;
  qc_checked_at?: string | null;
  packed_at?: string | null;
  delivered_at?: string | null;
  production_notes?: string | null;
  meta_json?: Record<string, unknown> | null;
  assembled_spec?: {
    materials?: Array<{
      id?: string | number;
      name?: string;
      quantity?: number | string;
      unit_name?: string;
    }>;
  } | null;
};

export type ProductionApiOrder = {
  id: string;
  tenant_id?: string | null;
  unit_uuid?: string | null;
  order_number?: string | null;
  order_date?: string | null;
  created_at?: string | null;
  status?: string | null;
  customer_name?: string | null;
  customer_phone?: string | null;
  pickup_date?: string | null;
  pickup_time?: string | null;
  notes?: string | null;
  items?: ProductionApiItem[];
};

export type ProductionRow = ProductionApiItem & {
  product_name: string;
  order_id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  pickup_date: string;
  pickup_time: string;
};

export type ProductionItem = {
  id: string;
  product: string;
  qty: number;
  unit: string;
  stage: ProductionStatus;
  pic: string;
};

export type ProductionOrder = {
  id: string;
  code: string;
  customer: string;
  deadline?: string;
  pickupTime?: string;
  items: ProductionItem[];
  stage: ProductionStatus;
  pic: string;
};

export type ProductionCommandCenterProps = {
  mode: ProductionMode;
  entityId: string;
  fetchUrl: string;
  basePath: string;
};

export type ProductionOrderDetailProps = {
  mode: ProductionMode;
  entityId: string;
  fetchUrl: string;
  orderId: string;
  basePath: string;
};
