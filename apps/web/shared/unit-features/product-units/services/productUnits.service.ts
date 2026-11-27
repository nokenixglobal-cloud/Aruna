// ======================================================
// apps/web/shared/unit-features/product-units/services/productUnits.service.ts
// ======================================================

import type {
  ProductUnit,
} from "../types/ProductUnits.types";

import {
  mapItems,
  normalizeItems,
} from "../utils/productUnits.utils";

// =====================================================
// API BASE
// =====================================================

const getApiBase = () => {
  return (
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000/api"
  )
    .replace(/\/+$/, "")
    .replace(/\/api$/, "");
};

// =====================================================
// RESPONSE ERROR
// =====================================================

const getResponseError = async (
  res: Response,
  fallbackMessage: string,
): Promise<Error> => {
  let message =
    `${fallbackMessage} (${res.status})`;

  try {
    const rawText =
      await res.text();

    if (!rawText) {
      return new Error(message);
    }

    let result: unknown;

    try {
      result =
        JSON.parse(rawText);
    } catch {
      result =
        rawText;
    }

    if (
      result &&
      typeof result === "object" &&
      "message" in result
    ) {
      const response =
        result as {
          message?: unknown;
        };

      if (
        typeof response.message ===
        "string"
      ) {
        message =
          response.message;
      }

      if (
        Array.isArray(
          response.message,
        )
      ) {
        message =
          response.message.join(", ");
      }
    } else if (
      typeof result === "string" &&
      result.trim()
    ) {
      message =
        result;
    }
  } catch {
    // Gunakan fallback message.
  }

  return new Error(message);
};

// =====================================================
// MASTER API
// =====================================================

export const getMasterProductUnits =
  async (): Promise<ProductUnit[]> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/master/product-units`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal mengambil master product units",
      );
    }

    const result =
      await res.json();

    return mapItems(
      normalizeItems(result),
    );
  };

export const createMasterProductUnit =
  async (
    payload: {
      name: string;
      symbol?: string;
      description?: string;
    },
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/master/product-units`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type":
              "application/json",
          },
          body:
            JSON.stringify(
              payload,
            ),
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal menyimpan master product unit",
      );
    }
  };

export const updateMasterProductUnit =
  async (
    id: string,
    payload: {
      name: string;
      symbol?: string;
      description?: string;
    },
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/master/product-units/${id}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type":
              "application/json",
          },
          body:
            JSON.stringify(
              payload,
            ),
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal menyimpan master product unit",
      );
    }
  };

// =====================================================
// TENANT API
// =====================================================

export const getTenantProductUnits =
  async (
    tenantId: string,
  ): Promise<ProductUnit[]> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/product-unit-configuration/tenant/${tenantId}/product-units/configuration`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal mengambil konfigurasi tenant",
      );
    }

    const result =
      await res.json();

    return mapItems(
      normalizeItems(result),
    );
  };

// =====================================================
// CREATE CUSTOM TENANT
// =====================================================

export const createTenantCustomProductUnit =
  async (
    tenantId: string,
    payload: {
      name: string;
      symbol?: string;
      description?: string;
    },
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/product-unit-configuration/tenant/${tenantId}/product-units/custom`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type":
              "application/json",
          },
          body:
            JSON.stringify(
              payload,
            ),
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal menambah product unit tenant",
      );
    }
  };

// =====================================================
// SAVE TENANT CONFIGURATION
//
// Backend sekarang TIDAK melakukan delete massal.
// =====================================================

export const updateTenantProductUnits =
  async (
    tenantId: string,
    items: ProductUnit[],
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/product-unit-configuration/tenant/${tenantId}/product-units/configuration`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type":
              "application/json",
          },
          body:
            JSON.stringify({
              unit_ids: items.map((item) => ({
                id: item.id,
                master_product_unit_id:
                  item.master_product_unit_id ?? undefined,
                name: item.name,
                symbol: item.symbol ?? undefined,
                description: item.description ?? undefined,
              })),
            }),
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal memperbarui konfigurasi tenant",
      );
    }
  };

// =====================================================
// APPLY MASTER DEFAULT → TENANT
//
// Behavior:
// - TIDAK delete existing
// - HANYA add missing Master
// - Custom tetap ada
// - Inactive existing tetap inactive
// - Tidak duplicate
// =====================================================

export const applyTenantProductUnitDefault =
  async (
    tenantId: string,
  ): Promise<ProductUnit[]> => {
    const API =
      getApiBase();

    const url =
      `${API}/api/product-unit-configuration/tenant/${tenantId}/product-units/default`;

    const res =
      await fetch(
        url,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type":
              "application/json",
          },
          cache: "no-store",
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal menerapkan default product unit tenant",
      );
    }

    const result =
      await res.json();

    return mapItems(
      normalizeItems(result),
    );
  };

// =====================================================
// COMPANY UNIT API
// =====================================================

export const getUnitProductUnits =
  async (
    unitUuid: string,
  ): Promise<ProductUnit[]> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/product-unit-configuration/unit/${unitUuid}/product-units/configuration`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal mengambil konfigurasi company unit",
      );
    }

    const result =
      await res.json();

    return mapItems(
      normalizeItems(result),
    );
  };

// =====================================================
// CREATE CUSTOM COMPANY UNIT
// =====================================================

export const createUnitCustomProductUnit =
  async (
    unitUuid: string,
    payload: {
      name: string;
      symbol?: string;
      description?: string;
    },
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/product-unit-configuration/unit/${unitUuid}/product-units/custom`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type":
              "application/json",
          },
          body:
            JSON.stringify(
              payload,
            ),
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal menambah product unit company unit",
      );
    }
  };

// =====================================================
// SAVE COMPANY UNIT CONFIGURATION
//
// Backend sekarang TIDAK melakukan delete massal.
// =====================================================

export const updateUnitProductUnits =
  async (
    unitUuid: string,
    items: ProductUnit[],
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/product-unit-configuration/unit/${unitUuid}/product-units/configuration`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type":
              "application/json",
          },
          body:
            JSON.stringify({
              unit_ids: items.map((item) => ({
                id: item.id,
                master_product_unit_id:
                  item.master_product_unit_id ?? undefined,
                name: item.name,
                symbol: item.symbol ?? undefined,
                description: item.description ?? undefined,
              })),
            }),
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal memperbarui konfigurasi company unit",
      );
    }
  };

// =====================================================
// APPLY MASTER DEFAULT → COMPANY UNIT
//
// Behavior:
// - TIDAK delete existing
// - HANYA add missing Master
// - Custom tetap ada
// - Inactive existing tetap inactive
// - Tidak duplicate
// =====================================================

export const applyUnitProductUnitDefault =
  async (
    unitUuid: string,
  ): Promise<ProductUnit[]> => {
    const API =
      getApiBase();

    const url =
      `${API}/api/product-unit-configuration/unit/${unitUuid}/product-units/default`;

    const res =
      await fetch(
        url,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type":
              "application/json",
          },
          cache: "no-store",
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal menerapkan default product unit company unit",
      );
    }

    const result =
      await res.json();

    return mapItems(
      normalizeItems(result),
    );
  };

// =====================================================
// MASTER ACTIONS
// =====================================================

export const deleteMasterProductUnit =
  async (
    id: string,
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/master/product-units/${id}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal memproses master product unit",
      );
    }
  };

export const toggleMasterProductUnit =
  async (
    id: string,
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/master/product-units/${id}/toggle`,
        {
          method: "PATCH",
          credentials: "include",
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal memproses master product unit",
      );
    }
  };

// =====================================================
// TENANT ACTIONS
// =====================================================

export const deleteTenantProductUnit =
  async (
    tenantId: string,
    id: string,
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/product-unit-configuration/tenant/${tenantId}/product-units/configuration/${id}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal memproses konfigurasi tenant",
      );
    }
  };

export const toggleTenantProductUnit =
  async (
    tenantId: string,
    id: string,
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/product-unit-configuration/tenant/${tenantId}/product-units/configuration/${id}/toggle`,
        {
          method: "PATCH",
          credentials: "include",
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal memproses konfigurasi tenant",
      );
    }
  };

// =====================================================
// COMPANY UNIT ACTIONS
// =====================================================

export const deleteUnitProductUnit =
  async (
    unitUuid: string,
    id: string,
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/product-unit-configuration/unit/${unitUuid}/product-units/configuration/${id}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal memproses konfigurasi company unit",
      );
    }
  };

export const toggleUnitProductUnit =
  async (
    unitUuid: string,
    id: string,
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/product-unit-configuration/unit/${unitUuid}/product-units/configuration/${id}/toggle`,
        {
          method: "PATCH",
          credentials: "include",
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal memproses konfigurasi company unit",
      );
    }
  };