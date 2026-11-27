//=================================================================================
// apps/web/shared/unit-features/inventory/stock-opname/services/stock-opname.service.ts
//=================================================================================

import type {
  CreateStockOpnamePayload,
  StockOpname,
  StockOpnameListResponse,
  StockOpnameMode,
  StockOpnameProductOption,
  StockOpnameWarehouse,
  UpdateStockOpnamePayload,
} from "../types/stock-opname.types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/?$/, "") ||
  "";

const DEFAULT_ENDPOINT =
  "/api/inventory/stock-opname";

const buildApiUrl = (
  endpoint: string,
  params?: Record<string, string | number | undefined | null>,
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
  options?: RequestInit,
): Promise<T> => {
  const response = await fetch(url, {
    ...options,
    credentials: "include",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {}),
    },
  });

  const text =
    await response.text();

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
        ? result.message ||
          result.error
        : undefined;

    throw new Error(
      message ||
        `Request gagal (${response.status})`,
    );
  }

  return (
    result?.data ??
    result
  ) as T;
};

const buildScopeParams = (
  mode: StockOpnameMode,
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

export async function fetchStockOpnameList(
  params: {
    mode: StockOpnameMode;
    tenantId?: string;
    unitUuid?: string;

    page?: number;
    limit?: number;

    warehouseId?: string;
    status?: string;
    search?: string;

    dateFrom?: string;
    dateTo?: string;

    apiEndpoint?: string;
  },
): Promise<StockOpnameListResponse> {
  const endpoint =
    params.apiEndpoint ||
    DEFAULT_ENDPOINT;

  const query = buildScopeParams(
    params.mode,
    params.tenantId,
    params.unitUuid,
  );

  Object.assign(query, {
    page: params.page ?? 1,
    limit: params.limit ?? 20,
    warehouse_id:
      params.warehouseId || undefined,
    status:
      params.status || undefined,
    search:
      params.search || undefined,
    date_from:
      params.dateFrom || undefined,
    date_to:
      params.dateTo || undefined,
  });

  const url =
    buildApiUrl(
      endpoint,
      query,
    );

  const result =
    await request<any>(url);

  const data =
    Array.isArray(result)
      ? result
      : Array.isArray(result?.data)
        ? result.data
        : [];

  const meta =
    result?.meta ?? {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
      total: data.length,
      total_pages:
        Math.max(
          1,
          Math.ceil(
            data.length /
              (params.limit ?? 20),
          ),
        ),
    };

  return {
    success:
      result?.success !== false,
    data,
    meta,
  };
}

export async function fetchStockOpname(
  id: string,
  params: {
    mode: StockOpnameMode;
    tenantId?: string;
    unitUuid?: string;
    apiEndpoint?: string;
  },
): Promise<StockOpname> {
  if (!id) {
    throw new Error(
      "ID stock opname wajib diisi",
    );
  }

  const endpoint =
    params.apiEndpoint ||
    DEFAULT_ENDPOINT;

  const scope =
    buildScopeParams(
      params.mode,
      params.tenantId,
      params.unitUuid,
    );

  const url =
    buildApiUrl(
      `${endpoint}/${id}`,
      scope,
    );

  return request<StockOpname>(
    url,
  );
}

export async function createStockOpname(
  payload: CreateStockOpnamePayload,
  params: {
    mode: StockOpnameMode;
    tenantId?: string;
    unitUuid?: string;
    apiEndpoint?: string;
  },
): Promise<StockOpname> {
  const scope =
    buildScopeParams(
      params.mode,
      params.tenantId,
      params.unitUuid,
    );

  const body: CreateStockOpnamePayload = {
    ...payload,
    ...scope,
  };

  const endpoint =
    params.apiEndpoint ||
    DEFAULT_ENDPOINT;

  const url =
    buildApiUrl(endpoint);

  return request<StockOpname>(
    url,
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
}

export async function updateStockOpname(
  id: string,
  payload: UpdateStockOpnamePayload,
  params: {
    mode: StockOpnameMode;
    tenantId?: string;
    unitUuid?: string;
    apiEndpoint?: string;
  },
): Promise<StockOpname> {
  if (!id) {
    throw new Error(
      "ID stock opname wajib diisi",
    );
  }

  const scope =
    buildScopeParams(
      params.mode,
      params.tenantId,
      params.unitUuid,
    );

  const body = {
    ...payload,
    ...scope,
  };

  const endpoint =
    params.apiEndpoint ||
    DEFAULT_ENDPOINT;

  const url =
    buildApiUrl(
      `${endpoint}/${id}`,
    );

  return request<StockOpname>(
    url,
    {
      method: "PUT",
      body: JSON.stringify(body),
    },
  );
}

export async function finalizeStockOpname(
  id: string,
  params: {
    mode: StockOpnameMode;
    tenantId?: string;
    unitUuid?: string;
    apiEndpoint?: string;
  },
): Promise<StockOpname> {
  if (!id) {
    throw new Error(
      "ID stock opname wajib diisi",
    );
  }

  const scope =
    buildScopeParams(
      params.mode,
      params.tenantId,
      params.unitUuid,
    );

  const endpoint =
    params.apiEndpoint ||
    DEFAULT_ENDPOINT;

  const url =
    buildApiUrl(
      `${endpoint}/${id}/finalize`,
      scope,
    );

  return request<StockOpname>(
    url,
    {
      method: "POST",
    },
  );
}

export async function deleteStockOpname(
  id: string,
  params: {
    mode: StockOpnameMode;
    tenantId?: string;
    unitUuid?: string;
    apiEndpoint?: string;
  },
): Promise<{
  success: boolean;
}> {
  if (!id) {
    throw new Error(
      "ID stock opname wajib diisi",
    );
  }

  const scope =
    buildScopeParams(
      params.mode,
      params.tenantId,
      params.unitUuid,
    );

  const endpoint =
    params.apiEndpoint ||
    DEFAULT_ENDPOINT;

  const url =
    buildApiUrl(
      `${endpoint}/${id}`,
      scope,
    );

  return request<{
    success: boolean;
  }>(
    url,
    {
      method: "DELETE",
    },
  );
}

export async function fetchStockOpnameWarehouses(
  params: {
    mode: StockOpnameMode;
    tenantId?: string;
    unitUuid?: string;
  },
): Promise<StockOpnameWarehouse[]> {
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

  const url =
    buildApiUrl(
      "/api/warehouses",
      query,
    );

  const result =
    await request<any>(url);

  const rows =
    Array.isArray(result)
      ? result
      : Array.isArray(result?.data)
        ? result.data
        : [];

  return rows
    .map(
      (warehouse: any) => ({
        id:
          warehouse.id ??
          warehouse.uuid,
        name:
          warehouse.name ??
          warehouse.warehouse_name ??
          "",
      }),
    )
    .filter(
      (
        warehouse: StockOpnameWarehouse,
      ) =>
        !!warehouse.id &&
        !!warehouse.name,
    );
}

export async function fetchStockOpnameProducts(
  params: {
    mode: StockOpnameMode;
    tenantId?: string;
    unitUuid?: string;
    warehouseId: string;
  },
): Promise<StockOpnameProductOption[]> {
  if (!params.warehouseId) {
    return [];
  }

  const scope =
    buildScopeParams(
      params.mode,
      params.tenantId,
      params.unitUuid,
    );

  const url =
    buildApiUrl(
      "/api/products",
      {
        ...scope,
        warehouse_id:
          params.warehouseId,
      },
    );

  const result =
    await request<any>(url);

  const products =
    Array.isArray(result)
      ? result
      : Array.isArray(result?.data)
        ? result.data
        : [];

  const options: StockOpnameProductOption[] =
    [];

  for (const product of products) {
    const variants =
      Array.isArray(
        product.variants,
      )
        ? product.variants
        : [];

    if (variants.length > 0) {
      for (const variant of variants) {
        const stocks =
          Array.isArray(
            variant.stocks,
          )
            ? variant.stocks
            : [];

        const stock =
          stocks.find(
            (item: any) =>
              item.warehouse_id ===
              params.warehouseId,
          );

        const stockQuantity =
          Number(
            stock?.quantity ??
              stock?.stock_quantity ??
              0,
          );

        if (
          stockQuantity < 0
        ) {
          continue;
        }

        options.push({
          id:
            variant.id ||
            `${product.id}-${variant.id}`,

          name:
            product.name ||
            product.product_name ||
            "",

          product_id:
            product.id,

          barcode:
            variant.barcode ??
            product.barcode ??
            null,

          product_barcode:
            product.barcode ??
            null,

          variant_id:
            variant.id,

          variant_name:
            variant.name ??
            variant.variant_name ??
            null,

          variant_barcode:
            variant.barcode ??
            null,

          base_unit_id:
            product.base_unit_id ??
            product.unit_id ??
            null,

          unit_id:
            product.base_unit_id ??
            product.unit_id ??
            null,

          unit_name:
            product.base_unit?.name ??
            product.unit?.name ??
            null,

          unit_symbol:
            product.base_unit?.symbol ??
            product.unit?.symbol ??
            null,

          unit_barcode:
            product.base_unit?.barcode ??
            product.unit?.barcode ??
            null,

          stock_quantity:
            stockQuantity,

          cost_price:
            Number(
              variant.cost_price ??
                product.cost_price ??
                0,
            ),

          cost_per_unit:
            Number(
              variant.cost_per_unit ??
                product.cost_per_unit ??
                variant.cost_price ??
                product.cost_price ??
                0,
            ),
        });
      }

      continue;
    }

    const stocks =
      Array.isArray(
        product.stocks,
      )
        ? product.stocks
        : [];

    const stock =
      stocks.find(
        (item: any) =>
          item.warehouse_id ===
          params.warehouseId,
      );

    const stockQuantity =
      Number(
        stock?.quantity ??
          stock?.stock_quantity ??
          0,
      );

    if (stockQuantity < 0) {
      continue;
    }

    options.push({
      id: product.id,

      name:
        product.name ??
        product.product_name ??
        "",

      product_id:
        product.id,

      barcode:
        product.barcode ??
        null,

      product_barcode:
        product.barcode ??
        null,

      variant_id:
        null,

      variant_name:
        null,

      variant_barcode:
        null,

      base_unit_id:
        product.base_unit_id ??
        product.unit_id ??
        null,

      unit_id:
        product.base_unit_id ??
        product.unit_id ??
        null,

      unit_name:
        product.base_unit?.name ??
        product.unit?.name ??
        null,

      unit_symbol:
        product.base_unit?.symbol ??
        product.unit?.symbol ??
        null,

      unit_barcode:
        product.base_unit?.barcode ??
        product.unit?.barcode ??
        null,

      stock_quantity:
        stockQuantity,

      cost_price:
        Number(
          product.cost_price ??
            0,
        ),

      cost_per_unit:
        Number(
          product.cost_per_unit ??
            product.cost_price ??
            0,
        ),
    });
  }

  return options;
}