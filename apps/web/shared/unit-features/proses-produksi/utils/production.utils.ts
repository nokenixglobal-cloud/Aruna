//========================================================================
// apps\web\shared\unit-features\proses-produksi\utils\production.utils.ts
//========================================================================

import type {
  ProductionOrder,
  ProductionRow,
  ProductionStatus,
} from "../types/production.types";

export const PRODUCTION_STATUSES: ProductionStatus[] = [
  "queue",
  "process",
  "qc",
  "packing",
  "done",
];

export function normalizeProductionStatus(value?: string): ProductionStatus {
  const status = String(value || "queue").toLowerCase();
  if (["completed", "complete", "finished"].includes(status)) return "done";
  if (["processing", "in_production"].includes(status)) return "process";
  if (status === "quality_control") return "qc";
  if (status === "in_packing") return "packing";
  return PRODUCTION_STATUSES.includes(status as ProductionStatus)
    ? (status as ProductionStatus)
    : "queue";
}

export function mapProductionOrders(rows: ProductionRow[]): ProductionOrder[] {
  const grouped = new Map<string, ProductionOrder>();

  for (const row of rows) {
    const orderId = String(row.order_id || row.order_number || "");
    if (!orderId) continue;

    let order = grouped.get(orderId);
    if (!order) {
      order = {
        id: orderId,
        code: row.order_number || "—",
        customer: row.customer_name || "Pelanggan",
        deadline: row.pickup_date || "",
        pickupTime: row.pickup_time || "",
        items: [],
        stage: "queue",
        pic: row.production_pic || "Belum ditentukan",
      };
      grouped.set(orderId, order);
    }

    const quantity = Number(row.quantity || 0);
    order.items.push({
      id: String(row.id),
      product: row.product_name || "Produk tanpa nama",
      qty: Number.isFinite(quantity) ? quantity : 0,
      unit: row.unit_name || "unit",
      stage: mapProductionStage(
        row.production_status,
        row.qc_status,
        row.packing_status,
      ),
      pic: row.production_pic || order.pic,
    });

    order.stage = getOrderProductionStage(order.items.map((item) => item.stage));
  }

  return Array.from(grouped.values());
}

function mapProductionStage(
  productionStatus?: string | null,
  qcStatus?: string | null,
  packingStatus?: string | null,
): ProductionStatus {
  const production = String(productionStatus || "").toLowerCase();
  const qc = String(qcStatus || "").toLowerCase();
  const packing = String(packingStatus || "").toLowerCase();

  if (["done", "complete", "completed", "finished"].includes(production)) return "done";
  if (["packed", "done", "complete", "completed"].includes(packing)) return "done";
  if (["packing", "in_packing"].includes(production) || packing === "packing") return "packing";
  if (["qc", "quality_control"].includes(production) || ["checking", "passed"].includes(qc)) return "qc";
  if (["process", "processing", "in_production"].includes(production)) return "process";
  return "queue";
}

function getOrderProductionStage(stages: ProductionStatus[]): ProductionStatus {
  const ordered: ProductionStatus[] = ["queue", "process", "qc", "packing", "done"];
  if (stages.length && stages.every((stage) => stage === "done")) return "done";
  return stages.reduce((earliest, stage) =>
    ordered.indexOf(stage) < ordered.indexOf(earliest) ? stage : earliest,
    stages[0] ?? "queue",
  );
}

export function productionContextId(
  context: { mode: "TENANT"; tenantId: string } | { mode: "UNIT"; unitUuid: string },
) {
  return context.mode === "TENANT" ? context.tenantId : context.unitUuid;
}
