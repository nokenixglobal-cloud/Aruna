// ======================================================
// apps/web/shared/unit-features/brands/services/brands.service.ts
// ======================================================

import type {
  Brand,
} from "../types/Brands.types";

import {
  mapItems,
  normalizeItems,
} from "../utils/brands.utils";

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
          response.message.join(
            ", ",
          );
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

export const getMasterBrands =
  async (): Promise<Brand[]> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/master/brands`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal mengambil master brands",
      );
    }

    const result =
      await res.json();

    return mapItems(
      normalizeItems(result),
    );
  };

export const createMasterBrand =
  async (
    payload: {
      name: string;
      kode?: string;
      description?: string;
    },
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/master/brands`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify(
            payload,
          ),
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal menyimpan master brand",
      );
    }
  };

export const updateMasterBrand =
  async (
    id: string,
    payload: {
      name: string;
      kode?: string;
      description?: string;
    },
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/master/brands/${id}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify(
            payload,
          ),
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal menyimpan master brand",
      );
    }
  };

// =====================================================
// TENANT API
// =====================================================

export const getTenantBrands =
  async (
    tenantId: string,
  ): Promise<Brand[]> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/products/tenant/${tenantId}/brands/configuration`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal mengambil konfigurasi brand tenant",
      );
    }

    const result =
      await res.json();

    return mapItems(
      normalizeItems(result),
    );
  };

export const createTenantCustomBrand =
  async (
    tenantId: string,
    payload: {
      name: string;
      kode?: string;
      description?: string;
    },
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/products/tenant/${tenantId}/brands/custom`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify(
            payload,
          ),
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal menambah brand tenant",
      );
    }
  };

export const updateTenantBrand =
  async (
    tenantId: string,
    id: string,
    payload: {
      name: string;
      kode?: string;
      description?: string;
      master_brand_id?: string;
    },
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/products/tenant/${tenantId}/brands/configuration/${id}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify(
            payload,
          ),
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal memperbarui brand tenant",
      );
    }
  };


export const applyTenantBrandDefault =
  async (
    tenantId: string,
  ): Promise<Brand[]> => {
    const API =
      getApiBase();

    const url =
      `${API}/api/products/tenant/${tenantId}/brands/default`;

    console.log(
      "APPLY TENANT BRAND DEFAULT:",
      {
        tenantId,
        url,
      },
    );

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

    const rawText =
      await res.text();

    let result:
      | unknown
      | null = null;

    if (rawText) {
      try {
        result =
          JSON.parse(
            rawText,
          );
      } catch {
        result =
          rawText;
      }
    }

    console.log(
      "APPLY TENANT BRAND DEFAULT RESPONSE:",
      {
        status: res.status,
        ok: res.ok,
        result,
      },
    );

    if (!res.ok) {
      let message =
        `Gagal mengambil default brand tenant (${res.status})`;

      if (
        result &&
        typeof result === "object"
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
            response.message.join(
              ", ",
            );
        }
      }

      throw new Error(
        message,
      );
    }

    return mapItems(
      normalizeItems(result),
    );
  };
    
// =====================================================
// COMPANY UNIT API
// =====================================================

export const getUnitBrands =
  async (
    unitUuid: string,
  ): Promise<Brand[]> => {
    const API =
      getApiBase();

    const url =
      `${API}/api/products/unit/${unitUuid}/brands/configuration`;

    console.log(
      "LOAD COMPANY UNIT BRANDS:",
      {
        unitUuid,
        url,
      },
    );

    const res =
      await fetch(
        url,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal mengambil konfigurasi brand company unit",
      );
    }

    const result =
      await res.json();

    console.log(
      "COMPANY UNIT BRANDS RESPONSE:",
      result,
    );

    return mapItems(
      normalizeItems(result),
    );
  };

export const createUnitCustomBrand =
  async (
    unitUuid: string,
    payload: {
      name: string;
      kode?: string;
      description?: string;
    },
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/products/unit/${unitUuid}/brands/custom`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify(
            payload,
          ),
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal menambah brand company unit",
      );
    }
  };

export const updateUnitBrand =
  async (
    unitUuid: string,
    id: string,
    payload: {
      name: string;
      kode?: string;
      description?: string;
      master_brand_id?: string;
    },
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/products/unit/${unitUuid}/brands/configuration/${id}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify(
            payload,
          ),
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal memperbarui brand company unit",
      );
    }
  };

export const applyUnitBrandDefault =
  async (
    unitUuid: string,
  ): Promise<Brand[]> => {
    const API =
      getApiBase();

    const url =
      `${API}/api/products/unit/${unitUuid}/brands/default`;

    console.log(
      "APPLY BRAND DEFAULT:",
      {
        unitUuid,
        url,
      },
    );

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

    const rawText =
      await res.text();

    let result:
      | unknown
      | null = null;

    if (rawText) {
      try {
        result =
          JSON.parse(
            rawText,
          );
      } catch {
        result =
          rawText;
      }
    }

    console.log(
      "APPLY BRAND DEFAULT RESPONSE:",
      {
        status: res.status,
        ok: res.ok,
        result,
      },
    );

    if (!res.ok) {
      let message =
        `Gagal mengambil default brand (${res.status})`;

      if (
        result &&
        typeof result ===
          "object"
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
            response.message.join(
              ", ",
            );
        }
      }

      throw new Error(
        message,
      );
    }

    return mapItems(
      normalizeItems(result),
    );
  };

// =====================================================
// MASTER ACTIONS
// =====================================================

export const deleteMasterBrand =
  async (
    id: string,
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/master/brands/${id}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal memproses master brand",
      );
    }
  };

export const toggleMasterBrand =
  async (
    id: string,
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/master/brands/${id}/toggle`,
        {
          method: "PATCH",
          credentials: "include",
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal memproses master brand",
      );
    }
  };

// =====================================================
// TENANT ACTIONS
// =====================================================

export const deleteTenantBrand =
  async (
    tenantId: string,
    id: string,
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/products/tenant/${tenantId}/brands/configuration/${id}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal memproses konfigurasi brand tenant",
      );
    }
  };

export const toggleTenantBrand =
  async (
    tenantId: string,
    id: string,
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/products/tenant/${tenantId}/brands/configuration/${id}/toggle`,
        {
          method: "PATCH",
          credentials: "include",
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal memproses konfigurasi brand tenant",
      );
    }
  };

// =====================================================
// COMPANY UNIT ACTIONS
// =====================================================

export const deleteUnitBrand =
  async (
    unitUuid: string,
    id: string,
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/products/unit/${unitUuid}/brands/configuration/${id}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal memproses konfigurasi brand company unit",
      );
    }
  };

export const toggleUnitBrand =
  async (
    unitUuid: string,
    id: string,
  ): Promise<void> => {
    const API =
      getApiBase();

    const res =
      await fetch(
        `${API}/api/products/unit/${unitUuid}/brands/configuration/${id}/toggle`,
        {
          method: "PATCH",
          credentials: "include",
        },
      );

    if (!res.ok) {
      throw await getResponseError(
        res,
        "Gagal memproses konfigurasi brand company unit",
      );
    }
  };

