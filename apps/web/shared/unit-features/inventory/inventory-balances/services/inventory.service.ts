//===================================================================
// apps\web\shared\unit-features\inventory\inventory-balances\services\inventory.service.ts
//===================================================================

import type {
  InventoryBalancesData,
  InventoryBalancesFilters,
  InventoryMode,
  InventoryWarehouse,
} from "../types/inventory.types";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000"
).replace(/\/api\/?$/, "");

//===================================================================
// BUILD INVENTORY URL
//===================================================================

function buildUrl(
  apiEndpoint: string,
  mode: InventoryMode,
  tenantId?: string,
  unitUuid?: string
): URL {
  const endpoint = apiEndpoint.startsWith("http")
    ? apiEndpoint
    : `${API_BASE}${
        apiEndpoint.startsWith("/")
          ? ""
          : "/"
      }${apiEndpoint}`;

  const url = new URL(endpoint);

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
// BUILD WAREHOUSE URL
//===================================================================

function buildWarehouseUrl(
  mode: InventoryMode,
  tenantId?: string,
  unitUuid?: string
): URL {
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

  return url;
}

//===================================================================
// APPEND FILTERS
//===================================================================

function appendFilters(
  url: URL,
  filters?: InventoryBalancesFilters
) {
  if (!filters) return;

  if (filters.range) {
    url.searchParams.set(
      "range",
      filters.range
    );
  }

  if (filters.warehouseId) {
    url.searchParams.set(
      "warehouse_id",
      filters.warehouseId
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
      const errorData =
        await response.json();

      if (
        typeof errorData?.message ===
        "string"
      ) {
        message =
          errorData.message;
      } else if (
        typeof errorData?.error ===
        "string"
      ) {
        message =
          errorData.error;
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
// FETCH INVENTORY BALANCES
//===================================================================

export async function fetchInventoryBalances(
  apiEndpoint: string,
  mode: InventoryMode,
  tenantId?: string,
  unitUuid?: string,
  filters?: InventoryBalancesFilters
): Promise<InventoryBalancesData> {
  const url = buildUrl(
    apiEndpoint,
    mode,
    tenantId,
    unitUuid
  );

  appendFilters(
    url,
    filters
  );

  const data =
    await request<InventoryBalancesData>(
      url
    );

  return normalizeInventoryBalances(
    data
  );
}

//===================================================================
// FETCH WAREHOUSES
//===================================================================

export async function fetchInventoryWarehouses(
  mode: InventoryMode,
  tenantId?: string,
  unitUuid?: string
): Promise<InventoryWarehouse[]> {
  const url =
    buildWarehouseUrl(
      mode,
      tenantId,
      unitUuid
    );

  const data =
    await request<
      InventoryWarehouse[]
    >(url);

  return Array.isArray(data)
    ? data
    : [];
}

//===================================================================
// NORMALIZE INVENTORY BALANCES
//===================================================================

function normalizeInventoryBalances(
  data?:
    | Partial<InventoryBalancesData>
    | null
): InventoryBalancesData {
  return {
    summary: {
      totalProduct:
        Number(
          data?.summary
            ?.totalProduct || 0
        ),

      totalVariant:
        Number(
          data?.summary
            ?.totalVariant || 0
        ),

      lowStock:
        Number(
          data?.summary
            ?.lowStock || 0
        ),

      stockIn:
        Number(
          data?.summary
            ?.stockIn || 0
        ),

      stockOut:
        Number(
          data?.summary
            ?.stockOut || 0
        ),

      inventoryValue:
        Number(
          data?.summary
            ?.inventoryValue || 0
        ),
    },

    warehouses:
      Array.isArray(
        data?.warehouses
      )
        ? data.warehouses
        : [],

    criticalItems:
      Array.isArray(
        data?.criticalItems
      )
        ? data.criticalItems
        : [],

    activities:
      Array.isArray(
        data?.activities
      )
        ? data.activities
        : [],

    movement:
      Array.isArray(
        data?.movement
      )
        ? data.movement
        : [],

    topProducts:
      Array.isArray(
        data?.topProducts
      )
        ? data.topProducts
        : [],

    intelligence: {
      fastMoving:
        Array.isArray(
          data?.intelligence
            ?.fastMoving
        )
          ? data.intelligence
              .fastMoving
          : [],

      slowMoving:
        Array.isArray(
          data?.intelligence
            ?.slowMoving
        )
          ? data.intelligence
              .slowMoving
          : [],
    },
  };
}

