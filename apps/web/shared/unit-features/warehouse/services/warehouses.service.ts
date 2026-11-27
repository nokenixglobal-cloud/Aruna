//=======================================================================
// apps\web\shared\unit-features\warehouse\services\warehouses.service.ts
//=======================================================================

import type {
  WarehouseFormData,
  WarehouseMode,
} from "../types/Warehouses.types";

//========================================================================
// API BASE
//========================================================================

const getApiBase = () => {
  const raw =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000/api";

  return raw
    .replace(/\/+$/, "")
    .replace(/\/api$/, "");
};

const getResponseError = async (
  response: Response,
): Promise<string> => {
  const text = await response.text();

  if (!text) {
    return `Request gagal (${response.status})`;
  }

  try {
    const json = JSON.parse(text) as {
      message?: string | string[];
      error?: string;
    };

    if (Array.isArray(json.message)) {
      return json.message.join(", ");
    }

    if (typeof json.message === "string") {
      return json.message;
    }

    if (typeof json.error === "string") {
      return json.error;
    }
  } catch {
    // Response bukan JSON.
  }

  return text;
};

const request = async <T>(
  url: string,
  options?: RequestInit,
): Promise<T> => {
  const response = await fetch(url, {
    credentials: "include",
    cache: "no-store",
    ...options,
    headers: {
      ...(options?.body
        ? {
            "Content-Type": "application/json",
          }
        : {}),
      ...(options?.headers || {}),
    },
  });

  if (!response.ok) {
    throw new Error(
      await getResponseError(response),
    );
  }

  const text =
    await response.text();

  if (!text) {
    return undefined as T;
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    return text as T;
  }
};

//========================================================================
// COMPANY UNIT
//========================================================================

type CompanyUnitResponse = {
  data?: {
    unit_uuid?: string;
    unit_name?: string;
  };
};

export const getCompanyUnit =
  async (
    unitUuid: string,
  ): Promise<string> => {
    const API =
      getApiBase();

    const result =
      await request<CompanyUnitResponse>(
        `${API}/api/company-units/${unitUuid}`,
      );

    return (
      result?.data?.unit_name ||
      "Unit Usaha"
    );
  };

//========================================================================
// OWNERSHIP
//========================================================================

const getOwnershipPayload = (
  form: WarehouseFormData,
  mode: WarehouseMode,
) => {
  if (mode === "TENANT") {
    return {
      tenant_id:
        form.tenant_id ?? null,
      unit_uuid: null,
    };
  }

  return {
    tenant_id: null,
    unit_uuid:
      form.unit_uuid ?? null,
  };
};

//========================================================================
// PAYLOAD
//========================================================================

const buildWarehousePayload = (
  form: WarehouseFormData,
  mode: WarehouseMode,
) => ({
  ...getOwnershipPayload(
    form,
    mode,
  ),

  name:
    form.nama.trim(),

  code:
    form.kode.trim(),

  description:
    form.description.trim(),

  address:
    form.alamat.trim(),

  capacity:
    Number(
      String(form.kapasitas)
        .replace(/\./g, "")
        .replace(",", "."),
    ) || 0,

  temperature:
    form.suhu.trim()
      ? Number(
          String(
            form.suhu,
          ).replace(
            ",",
            ".",
          ),
        )
      : null,

  product_unit_id:
    form.productUnitId || null,

  is_active:
    form.isActive,
});

//========================================================================
// GET WAREHOUSES
//========================================================================

export const getWarehouses =
  async (
    fetchUrl: string,
    mode: WarehouseMode,
    entityId: string,
  ): Promise<unknown> => {
    const params =
      new URLSearchParams();

    if (mode === "TENANT") {
      params.set(
        "tenantId",
        entityId,
      );
    } else {
      params.set(
        "unitUuid",
        entityId,
      );
    }

    const separator =
      fetchUrl.includes("?")
        ? "&"
        : "?";

    return request(
      `${fetchUrl}${separator}${params.toString()}`,
    );
  };

//========================================================================
// GET PRODUCT UNITS
//========================================================================

export const getWarehouseProductUnits =
  async (
    mode: WarehouseMode,
    entityId: string,
  ): Promise<unknown> => {
    const API =
      getApiBase();

    if (mode === "TENANT") {
      return request(
        `${API}/api/product-unit-configuration/tenant/${entityId}/product-units/configuration`,
      );
    }

    return request(
      `${API}/api/product-unit-configuration/unit/${entityId}/product-units/configuration`,
    );
  };

//========================================================================
// CREATE
//========================================================================

export const createWarehouse =
  async (
    saveUrl: string,
    form: WarehouseFormData,
    mode: WarehouseMode,
  ): Promise<unknown> => {
    return request(
      saveUrl,
      {
        method: "POST",
        body: JSON.stringify(
          buildWarehousePayload(
            form,
            mode,
          ),
        ),
      },
    );
  };

//========================================================================
// UPDATE
//========================================================================

export const updateWarehouse =
  async (
    saveUrl: string,
    id: string,
    form: WarehouseFormData,
    mode: WarehouseMode,
  ): Promise<unknown> => {
    return request(
      `${saveUrl}/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(
          buildWarehousePayload(
            form,
            mode,
          ),
        ),
      },
    );
  };

//========================================================================
// DELETE
//========================================================================

export const deleteWarehouse =
  async (
    saveUrl: string,
    id: string,
  ): Promise<void> => {
    await request(
      `${saveUrl}/${id}`,
      {
        method: "DELETE",
      },
    );
  };

