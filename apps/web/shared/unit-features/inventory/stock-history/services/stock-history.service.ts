//================================================================================
// apps/web/shared/unit-features/inventory/stock-history/services/stock-history.service.ts
//================================================================================

import type {
  StockHistoryListResponse,
  StockHistoryMode,
  StockHistorySource,
  StockHistoryWarehouse,
} from "../types/stock-history.types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/?$/, "") ||
  "";

const DEFAULT_ENDPOINT =
  "/api/inventory/stock-history";

const buildApiUrl = (
  endpoint: string,
  params?: Record<
    string,
    string | number | undefined | null
  >,
) => {
  const url = new URL(
    endpoint.startsWith("http")
      ? endpoint
      : `${API_BASE}${endpoint}`,
    typeof window !== "undefined"
      ? window.location.origin
      : "http://localhost",
  );

  Object.entries(params ?? {}).forEach(
    ([key, value]) => {
      if (
        value !== undefined &&
        value !== null &&
        value !== ""
      ) {
        url.searchParams.set(
          key,
          String(value),
        );
      }
    },
  );

  return url.toString();
};

const request = async <T>(
  url: string,
): Promise<T> => {
  const response = await fetch(url, {
    credentials: "include",
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  const text = await response.text();

  let result: any = null;

  if (text) {
    try {
      result = JSON.parse(text);
    } catch {
      result = text;
    }
  }

  if (!response.ok) {
    const message =
      typeof result === "object" &&
      result !== null
        ? result.message || result.error
        : undefined;

    throw new Error(
      message ||
        `Request gagal (${response.status})`,
    );
  }

  return result as T;
};

const buildScopeParams = (
  mode: StockHistoryMode,
  tenantId?: string,
  unitUuid?: string,
) => {
  if (mode === "TENANT") {
    if (!tenantId) {
      throw new Error(
        "tenantId wajib diisi untuk mode TENANT",
      );
    }

    return {
      tenant_id: tenantId,
    };
  }

  if (!unitUuid) {
    throw new Error(
      "unitUuid wajib diisi untuk mode UNIT",
    );
  }

  return {
    unit_uuid: unitUuid,
  };
};

export async function fetchStockHistory(
  params: {
    mode: StockHistoryMode;
    tenantId?: string;
    unitUuid?: string;

    page?: number;
    limit?: number;

    range?: string;
    warehouseId?: string;
    source?: StockHistorySource;
    search?: string;

    dateFrom?: string;
    dateTo?: string;

    apiEndpoint?: string;
  },
): Promise<StockHistoryListResponse> {
  const endpoint =
    params.apiEndpoint ||
    DEFAULT_ENDPOINT;

  const scope = buildScopeParams(
    params.mode,
    params.tenantId,
    params.unitUuid,
  );

  const url = buildApiUrl(
    endpoint,
    {
      ...scope,
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      warehouse_id:
        params.warehouseId || undefined,
      source:
        params.source || undefined,
      search:
        params.search?.trim() || undefined,
      date_from:
        params.dateFrom || undefined,
      date_to:
        params.dateTo || undefined,
    },
  );

  const result =
    await request<StockHistoryListResponse>(
      url,
    );

  return {
    success: result?.success !== false,
    data: Array.isArray(result?.data)
      ? result.data
      : [],
    summary: {
      total_movements: Number(
        result?.summary?.total_movements ?? 0,
      ),
      stock_in_qty: Number(
        result?.summary?.stock_in_qty ?? 0,
      ),
      stock_out_qty: Number(
        result?.summary?.stock_out_qty ?? 0,
      ),
      stock_opname_qty: Number(
        result?.summary?.stock_opname_qty ?? 0,
      ),
    },
    meta: {
      page: Number(
        result?.meta?.page ??
          params.page ??
          1,
      ),
      limit: Number(
        result?.meta?.limit ??
          params.limit ??
          10,
      ),
      total: Number(
        result?.meta?.total ?? 0,
      ),
      total_pages: Number(
        result?.meta?.total_pages ?? 0,
      ),
    },
  };
}

export async function fetchStockHistoryWarehouses(
  params: {
    mode: StockHistoryMode;
    tenantId?: string;
    unitUuid?: string;
  },
): Promise<StockHistoryWarehouse[]> {
  const query: Record<
    string,
    string | undefined
  > = {};

  if (params.mode === "TENANT") {
    if (!params.tenantId) {
      throw new Error(
        "tenantId wajib diisi untuk mode TENANT",
      );
    }

    query.tenantId =
      params.tenantId;
  } else {
    if (!params.unitUuid) {
      throw new Error(
        "unitUuid wajib diisi untuk mode UNIT",
      );
    }

    query.unitUuid =
      params.unitUuid;
  }

  const result = await request<any>(
    buildApiUrl(
      "/api/warehouses",
      query,
    ),
  );

  const rows = Array.isArray(result)
    ? result
    : Array.isArray(result?.data)
      ? result.data
      : [];

  return rows
    .map((warehouse: any) => ({
      id:
        warehouse.id ??
        warehouse.uuid,
      name:
        warehouse.name ??
        warehouse.warehouse_name ??
        "",
    }))
    .filter(
      (warehouse: StockHistoryWarehouse) =>
        !!warehouse.id &&
        !!warehouse.name,
    );
}
