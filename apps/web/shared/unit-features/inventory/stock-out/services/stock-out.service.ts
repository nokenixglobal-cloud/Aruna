//===================================================================
// apps\web\shared\unit-features\inventory\stock-out\services\stock-out.service.ts
//===================================================================

import type {
  CreateStockOutPayload,
  StockOutFilters,
  StockOutListResponse,
  StockOutMode,
  StockOutProductOption,
  StockOutWarehouse,
} from "../types/stock-out.types";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000"
).replace(/\/api\/?$/, "");

//===================================================================
// API URL
//===================================================================

function buildApiUrl(
  endpoint: string,
  mode: StockOutMode,
  tenantId?: string,
  unitUuid?: string
): URL {
  const normalizedEndpoint =
    endpoint.startsWith("http")
      ? endpoint
      : `${API_BASE}${
          endpoint.startsWith("/")
            ? ""
            : "/"
        }${endpoint}`;

  const url = new URL(
    normalizedEndpoint
  );

  if (
    mode === "TENANT" &&
    tenantId
  ) {
    url.searchParams.set(
      "tenant_id",
      tenantId
    );
  }

  if (
    mode === "UNIT" &&
    unitUuid
  ) {
    url.searchParams.set(
      "unit_uuid",
      unitUuid
    );
  }

  return url;
}

//===================================================================
// FILTERS
//===================================================================

function appendFilters(
  url: URL,
  filters?: StockOutFilters
) {
  if (!filters) {
    return;
  }

  url.searchParams.set(
    "page",
    String(filters.page)
  );

  url.searchParams.set(
    "limit",
    String(filters.limit)
  );

  if (filters.warehouseId) {
    url.searchParams.set(
      "warehouse_id",
      filters.warehouseId
    );
  }

  if (filters.reason) {
    url.searchParams.set(
      "reason",
      filters.reason
    );
  }

  if (filters.search?.trim()) {
    url.searchParams.set(
      "search",
      filters.search.trim()
    );
  }

  if (filters.dateFrom) {
    url.searchParams.set(
      "date_from",
      filters.dateFrom
    );
  }

  if (filters.dateTo) {
    url.searchParams.set(
      "date_to",
      filters.dateTo
    );
  }
}

//===================================================================
// REQUEST
//===================================================================

async function request<T>(
  url: URL,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(
    url.toString(),
    {
      ...options,
      credentials: "include",
      cache: "no-store",
      headers: {
        "Content-Type":
          "application/json",
        ...(options?.headers || {}),
      },
    }
  );

  if (!response.ok) {
    let message =
      `Request gagal (${response.status})`;

    try {
      const json =
        await response.json();

      if (
        typeof json?.message ===
        "string"
      ) {
        message =
          Array.isArray(
            json.message
          )
            ? json.message.join(
                ", "
              )
            : json.message;
      } else if (
        typeof json?.error ===
        "string"
      ) {
        message = json.error;
      }
    } catch {
      // Response bukan JSON.
    }

    throw new Error(message);
  }

  const result =
    await response.json();

  return (
    result?.data ??
    result
  ) as T;
}

//===================================================================
// STOCK OUT LIST
//===================================================================

export async function fetchStockOutList(
  apiEndpoint: string,
  mode: StockOutMode,
  tenantId: string | undefined,
  unitUuid: string | undefined,
  filters: StockOutFilters
): Promise<StockOutListResponse> {
  const url = buildApiUrl(
    apiEndpoint ||
      "/api/inventory/stock-out",
    mode,
    tenantId,
    unitUuid
  );

  appendFilters(
    url,
    filters
  );

  const result =
    await request<StockOutListResponse>(
      url
    );

  return {
    success: Boolean(
      result?.success ?? true
    ),

    data: Array.isArray(
      result?.data
    )
      ? result.data
      : [],

    meta: {
      page: Number(
        result?.meta?.page ??
          filters.page ??
          1
      ),

      limit: Number(
        result?.meta?.limit ??
          filters.limit ??
          20
      ),

      total: Number(
        result?.meta?.total ?? 0
      ),

      total_pages: Number(
        result?.meta?.total_pages ??
          0
      ),
    },
  };
}

//===================================================================
// PRODUCT SEARCH
//===================================================================

export async function fetchStockOutProducts(
  mode: StockOutMode,
  tenantId?: string,
  unitUuid?: string,
  search?: string
): Promise<StockOutProductOption[]> {
  const url = buildApiUrl(
    "/api/products",
    mode,
    tenantId,
    unitUuid
  );

  const keyword =
    search?.trim() ?? "";

  if (keyword) {
    url.searchParams.set(
      "search",
      keyword
    );
  }

  const result =
    await request<
      | {
          data?: any[];
        }
      | any[]
    >(url);

  const products =
    Array.isArray(result)
      ? result
      : Array.isArray(
          result?.data
        )
        ? result.data
        : [];

  return products.map(
    (product: any) => {
      const baseUnit =
        product?.base_unit ??
        null;

      const baseUnitId =
        product?.base_unit_id ??
        baseUnit?.id ??
        null;

      const baseUnitName =
        product?.unit_name ??
        baseUnit?.name ??
        null;

      const baseUnitSymbol =
        product?.unit_symbol ??
        baseUnit?.symbol ??
        null;

      const baseUnitBarcode =
        product?.unit_barcode ??
        product?.base_unit_barcode ??
        null;

      const baseUnitCost =
        product?.cost_price ??
        null;

      const variants =
        Array.isArray(
          product?.variants
        )
          ? product.variants
          : [];

      const normalizedVariants =
        variants.map(
          (variant: any) => {
            const units =
              Array.isArray(
                variant?.units
              )
                ? variant.units
                : [];

            const baseVariantUnit =
              units.find(
                (unit: any) =>
                  String(
                    unit?.unit_id ??
                      unit?.id ??
                      ""
                  ) ===
                  String(
                    baseUnitId ??
                      ""
                  )
              ) ??
              units.find(
                (unit: any) =>
                  unit?.is_base ===
                  true
              ) ??
              units.find(
                (unit: any) =>
                  Number(
                    unit?.conversion
                  ) === 1
              ) ??
              null;

            const variantCost =
              baseVariantUnit?.cost_price ??
              baseVariantUnit?.cost ??
              variant?.cost_price ??
              product?.cost_price ??
              null;

            const stocks =
              Array.isArray(
                variant?.stocks
              )
                ? variant.stocks
                : [];

            return {
              ...variant,

              variant_id:
                variant?.id ??
                null,

              variant_name:
                variant?.name ??
                null,

              variant_barcode:
                variant?.barcode ??
                null,

              unit_id:
                baseVariantUnit?.unit_id ??
                baseUnitId,

              unit_name:
                baseVariantUnit?.unit_name ??
                baseVariantUnit?.name ??
                baseUnitName,

              unit_symbol:
                baseVariantUnit?.unit_symbol ??
                baseVariantUnit?.symbol ??
                baseUnitSymbol,

              unit_barcode:
                baseVariantUnit?.barcode ??
                baseUnitBarcode,

              cost_price:
                variantCost,

              cost_per_unit:
                variantCost,

              stocks: stocks.map(
                (stock: any) => ({
                  warehouse_id:
                    stock?.warehouse_id ??
                    null,

                  quantity: Number(
                    stock?.qty ??
                      stock?.quantity ??
                      stock?.stock_quantity ??
                      0
                  ),
                })
              ),
            };
          }
        );

      const stocks =
        Array.isArray(
          product?.stocks
        )
          ? product.stocks
          : [];

      return {
        ...product,

        id: String(
          product?.id ?? ""
        ),

        name:
          product?.name ?? "",

        barcode:
          baseUnitBarcode,

        product_barcode:
          product?.barcode ??
          null,

        base_unit_id:
          baseUnitId,

        unit_id:
          baseUnitId,

        unit_name:
          baseUnitName,

        unit_symbol:
          baseUnitSymbol,

        unit_barcode:
          baseUnitBarcode,

        cost_per_unit:
          baseUnitCost,

        cost_price:
          baseUnitCost,

        variants:
          normalizedVariants,

        stocks: stocks.map(
          (stock: any) => ({
            warehouse_id:
              stock?.warehouse_id ??
              null,

            quantity: Number(
              stock?.qty ??
                stock?.quantity ??
                stock?.stock_quantity ??
                0
            ),
          })
        ),
      };
    }
  );
}

//===================================================================
// CREATE STOCK OUT
//===================================================================

export async function createStockOut(
  apiEndpoint: string,
  mode: StockOutMode,
  tenantId: string | undefined,
  unitUuid: string | undefined,
  payload: CreateStockOutPayload
) {
  const url = buildApiUrl(
    apiEndpoint ||
      "/api/inventory/stock-out",
    mode,
    tenantId,
    unitUuid
  );

  const scopedPayload:
    CreateStockOutPayload = {
    ...payload,

    ...(mode === "TENANT"
      ? {
          tenant_id:
            tenantId,
          unit_uuid: null,
        }
      : {
          tenant_id: null,
          unit_uuid:
            unitUuid,
        }),
  };

  return request<{
    success: boolean;
    message: string;
    data: unknown[];
  }>(
    url,
    {
      method: "POST",
      body: JSON.stringify(
        scopedPayload
      ),
    }
  );
}

//===================================================================
// WAREHOUSES
//===================================================================

export async function fetchStockOutWarehouses(
  mode: StockOutMode,
  tenantId?: string,
  unitUuid?: string
): Promise<StockOutWarehouse[]> {
  const url = new URL(
    `${API_BASE}/api/warehouses`
  );

  if (
    mode === "TENANT" &&
    tenantId
  ) {
    url.searchParams.set(
      "tenantId",
      tenantId
    );
  }

  if (
    mode === "UNIT" &&
    unitUuid
  ) {
    url.searchParams.set(
      "unitUuid",
      unitUuid
    );
  }

  const result =
    await request<
      StockOutWarehouse[]
    >(url);

  return Array.isArray(result)
    ? result
    : [];
}