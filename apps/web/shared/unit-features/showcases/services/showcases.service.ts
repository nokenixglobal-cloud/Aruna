//=======================================================================
// apps\web\shared\unit-features\showcase\services\showcases.service.ts
//=======================================================================

import type {
  ShowcaseFormData,
  ShowcaseMode,
} from "../types/Showcases.types";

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

//========================================================================
// RESPONSE ERROR
//========================================================================

const getResponseError = async (
  response: Response,
): Promise<string> => {
  const text =
    await response.text();

  if (!text) {
    return `Request gagal (${response.status})`;
  }

  try {
    const json = JSON.parse(text) as {
      message?: string | string[];
      error?: string;
    };

    if (
      Array.isArray(
        json.message,
      )
    ) {
      return json.message.join(
        ", ",
      );
    }

    if (
      typeof json.message ===
      "string"
    ) {
      return json.message;
    }

    if (
      typeof json.error ===
      "string"
    ) {
      return json.error;
    }
  } catch {
    // Response bukan JSON.
  }

  return text;
};

//========================================================================
// REQUEST
//========================================================================

const request = async <T>(
  url: string,
  options?: RequestInit,
): Promise<T> => {
  const response =
    await fetch(url, {
      credentials: "include",
      cache: "no-store",
      ...options,
      headers: {
        ...(options?.body
          ? {
              "Content-Type":
                "application/json",
            }
          : {}),
        ...(options?.headers || {}),
      },
    });

  if (!response.ok) {
    throw new Error(
      await getResponseError(
        response,
      ),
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
// OWNERSHIP
//========================================================================

const getOwnershipPayload = (
  form: ShowcaseFormData,
  mode: ShowcaseMode,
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

const buildShowcasePayload = (
  form: ShowcaseFormData,
  mode: ShowcaseMode,
) => ({
  ...getOwnershipPayload(
    form,
    mode,
  ),

  warehouse_id:
    form.warehouseId,

  name:
    form.nama.trim(),

  description:
    form.description.trim() ||
    null,

  sort_order:
    Number(form.sortOrder) || 0,

  is_active:
    form.isActive,
});

//========================================================================
// GET SHOWCASES
//========================================================================

export const getShowcases =
  async (
    fetchUrl: string,
    mode: ShowcaseMode,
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
// GET WAREHOUSES
//========================================================================

export const getShowcaseWarehouses =
  async (
    mode: ShowcaseMode,
    entityId: string,
  ): Promise<unknown> => {
    const API =
      getApiBase();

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

    return request(
      `${API}/api/warehouses?${params.toString()}`,
    );
  };

//========================================================================
// CREATE
//========================================================================

export const createShowcase =
  async (
    saveUrl: string,
    form: ShowcaseFormData,
    mode: ShowcaseMode,
  ): Promise<unknown> => {
    return request(
      saveUrl,
      {
        method: "POST",
        body: JSON.stringify(
          buildShowcasePayload(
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

export const updateShowcase =
  async (
    saveUrl: string,
    id: string,
    form: ShowcaseFormData,
    mode: ShowcaseMode,
  ): Promise<unknown> => {
    return request(
      `${saveUrl}/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(
          buildShowcasePayload(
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

export const deleteShowcase =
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