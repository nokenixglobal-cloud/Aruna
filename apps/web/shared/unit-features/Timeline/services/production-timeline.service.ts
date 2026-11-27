//================================================================================
// apps\web\shared\unit-features\Timeline\services\production-timeline.service.ts
//================================================================================

import type {
  ProductionStatus,
  ProductionTimelineRow,
  ProductionTimelineScope,
} from "../types/production-timeline.types";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api"
).replace(/\/+$/, "");

function buildScopeQuery(scope: ProductionTimelineScope): string {
  const params = new URLSearchParams();

  if (scope.mode === "TENANT") {
    params.set("tenant_id", scope.tenantId);
  } else {
    params.set("unit_uuid", scope.unitUuid);
  }

  return params.toString();
}

async function readResponse<T>(
  response: Response,
): Promise<T> {
  const text = await response.text();
  let body: unknown = null;

  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }

  if (!response.ok) {
    const message =
      typeof body === "object" && body !== null
        ? (body as { message?: string; error?: string }).message ??
          (body as { error?: string }).error
        : undefined;

    throw new Error(
      message || `Request gagal (${response.status})`,
    );
  }

  return body as T;
}

type OrderItemResponse = {
  id: string;
  product_type?: string | null;
  name?: string | null;
  quantity?: number | string | null;
  production_status?: string | null;
  production_pic?: string | null;
  production_deadline?: string | null;
  production_notes?: string | null;
  production_started_at?: string | null;
  production_finished_at?: string | null;
  qc_status?: string | null;
  qc_checked_at?: string | null;
  packing_status?: string | null;
  packed_at?: string | null;
  delivered_at?: string | null;
  priority_level?: string | null;
};

type OrderResponse = {
  id: string;
  order_number?: string | null;
  order_date?: string | null;
  created_at?: string | null;
  customer_name?: string | null;
  source?: "marketplace" | "dashboard" | null;
  payment_status?: string | null;
  pickup_date?: string | null;
  pickup_time?: string | null;
  items?: OrderItemResponse[] | null;
};

function mapOrderItemToTimelineRow(
  order: OrderResponse,
  item: OrderItemResponse,
): ProductionTimelineRow {
  return {
    id: item.id,
    order_item_id: item.id,
    order_id: order.id,
    order_number: order.order_number ?? "",
    customer_name: order.customer_name ?? "",
    source: order.source ?? "unknown",
    payment_status: order.payment_status ?? null,
    product_type: item.product_type ?? "product",
    product_name: item.name ?? "Produk tanpa nama",
    quantity: item.quantity ?? 0,
    production_status: item.production_status ?? "pending",
    production_pic: item.production_pic ?? null,
    production_deadline: item.production_deadline ?? null,
    production_notes: item.production_notes ?? "",
    production_started_at: item.production_started_at ?? null,
    production_finished_at: item.production_finished_at ?? null,
    qc_status: item.qc_status ?? "pending",
    qc_checked_at: item.qc_checked_at ?? null,
    packing_status: item.packing_status ?? "pending",
    packed_at: item.packed_at ?? null,
    delivered_at: item.delivered_at ?? null,
    priority_level: item.priority_level ?? "normal",
    pickup_date: order.pickup_date ?? null,
    pickup_time: order.pickup_time ?? null,
    created_at: order.created_at ?? order.order_date ?? null,
  } as ProductionTimelineRow;
}

export async function fetchProductionOrders(
  scope: ProductionTimelineScope,
  signal?: AbortSignal,
): Promise<ProductionTimelineRow[]> {
  const query = buildScopeQuery(scope);
  const url = `${API_BASE}/inventory/orders/production?${query}`;

  const response = await fetch(url, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
    signal,
    headers: {
      Accept: "application/json",
    },
  });

  const result = await readResponse<
    OrderResponse[] | { data?: OrderResponse[] }
  >(response);

  const orders = Array.isArray(result)
    ? result
    : Array.isArray(result?.data)
      ? result.data
      : [];

  const eligiblePaymentStatuses = new Set(["DP", "PAID", "SETTLED", "SUCCESS"]);
  return orders.flatMap((order) => {
    if (!eligiblePaymentStatuses.has(String(order.payment_status ?? "").toUpperCase())) {
      return [];
    }
    return (order.items ?? [])
      .filter((item) => String(item.product_type ?? "").toLowerCase() === "assembled")
      .map((item) => mapOrderItemToTimelineRow(order, item));
  });
}

export async function updateProductionOrderStatus(
  orderItemId: string,
  status: ProductionStatus,
  scope: ProductionTimelineScope,
): Promise<void> {
  const query = buildScopeQuery(scope);
  const url =
    `${API_BASE}/inventory/orders/items/${encodeURIComponent(orderItemId)}/production-status?${query}`;

  const response = await fetch(url, {
    method: "PATCH",
    credentials: "include",
    cache: "no-store",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status }),
  });

  await readResponse<unknown>(response);
}
