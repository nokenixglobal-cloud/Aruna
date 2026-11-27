//=============================================================================
// apps\web\shared\unit-features\proses-produksi\services\production.service.ts
//=============================================================================

import type {
  ProductionApiOrder,
  ProductionMode,
  ProductionRow,
  ProductionStatus,
} from "../types/production.types";

const getApiBase = () => {
  const raw = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
  return raw.replace(/\/+$/, "").replace(/\/api$/, "");
};

export const API_URL = `${getApiBase()}/api`;

async function getResponseError(response: Response) {
  const body = await response.text();
  if (!body) return `Request gagal (${response.status})`;

  try {
    const parsed = JSON.parse(body) as {
      message?: string | string[];
      error?: string;
    };
    if (Array.isArray(parsed.message)) return parsed.message.join(", ");
    if (typeof parsed.message === "string") return parsed.message;
    if (typeof parsed.error === "string") return parsed.error;
  } catch {
    // Response bukan JSON; gunakan teksnya.
  }

  return body;
}

async function request<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
    signal,
  });

  if (!response.ok) {
    throw new Error(await getResponseError(response));
  }

  const body = await response.text();
  if (!body) return undefined as T;

  try {
    return JSON.parse(body) as T;
  } catch {
    return body as T;
  }
}

function buildContextQuery(mode: ProductionMode, entityId: string) {
  const params = new URLSearchParams();
  params.set(mode === "TENANT" ? "tenant_id" : "unit_uuid", entityId);
  return params.toString();
}

function normalizeOrders(result: unknown): ProductionApiOrder[] {
  if (Array.isArray(result)) return result as ProductionApiOrder[];
  if (!result || typeof result !== "object") return [];

  const value = result as Record<string, unknown>;
  if (Array.isArray(value.data)) return value.data as ProductionApiOrder[];
  if (Array.isArray(value.orders)) return value.orders as ProductionApiOrder[];
  return [];
}

function toProductionRow(
  order: ProductionApiOrder,
  item: NonNullable<ProductionApiOrder["items"]>[number],
): ProductionRow {
  return {
    ...item,
    id: item.id,
    order_id: order.id,
    order_number: order.order_number ?? "",
    customer_name: order.customer_name ?? "",
    customer_phone: order.customer_phone ?? "",
    pickup_date: order.pickup_date ?? "",
    pickup_time: order.pickup_time ?? "",
    product_name: item.name ?? "Produk tanpa nama",
    name: item.name ?? "Produk tanpa nama",
    quantity: item.quantity ?? 0,
    production_status: item.production_status ?? "pending",
    qc_status: item.qc_status ?? "pending",
    packing_status: item.packing_status ?? "pending",
  };
}

async function fetchScopedOrders(
  fetchUrl: string,
  mode: ProductionMode,
  entityId: string,
  signal?: AbortSignal,
) {
  const query = buildContextQuery(mode, entityId);
  const separator = fetchUrl.includes("?") ? "&" : "?";
  const result = await request<unknown>(`${fetchUrl}${separator}${query}`, signal);
  return normalizeOrders(result);
}

export async function getProductionOrders(
  fetchUrl: string,
  mode: ProductionMode,
  entityId: string,
  signal?: AbortSignal,
): Promise<ProductionRow[]> {
  const orders = await fetchScopedOrders(fetchUrl, mode, entityId, signal);
  return orders.flatMap((order) =>
    (order.items ?? []).map((item) => toProductionRow(order, item)),
  );
}

export async function getProductionOrderDetail(
  fetchUrl: string,
  mode: ProductionMode,
  entityId: string,
  itemId: string,
  signal?: AbortSignal,
) {
  const orders = await fetchScopedOrders(fetchUrl, mode, entityId, signal);
  const order = orders.find((candidate) =>
    candidate.items?.some((item) => item.id === itemId),
  );
  const item = order?.items?.find((candidate) => candidate.id === itemId);

  if (!order || !item) return null;

  return {
    ...toProductionRow(order, item),
    notes: order.notes ?? "",
    created_at: order.created_at ?? order.order_date ?? "",
    product: {
      name: item.name ?? "Produk tanpa nama",
      materials: item.assembled_spec?.materials ?? [],
    },
  };
}

export async function updateProductionStatus(
  _fetchUrl: string,
  _mode: ProductionMode,
  _entityId: string,
  _itemId: string,
  _status: ProductionStatus,
): Promise<never> {
  throw new Error(
    "BE belum menyediakan endpoint untuk memperbarui status inventory.order_items.",
  );
}

export { buildContextQuery };
