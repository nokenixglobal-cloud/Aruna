//==================================================================
// apps\web\shared\unit-features\pesanan\services\orders.service.ts
//==================================================================

import type {
  OrderFormData,
  OrderMode,
} from "../types/Orders.types";

import {
  buildOrderPayload,
} from "../utils/orders.utils";

//==================================================================
// API BASE
//==================================================================

const getApiBase = (): string => {
  const raw =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000/api";

  return raw
    .replace(/\/+$/, "")
    .replace(/\/api$/, "");
};

//==================================================================
// RESPONSE ERROR
//==================================================================

const getResponseError = async (
  response: Response,
): Promise<string> => {
  const text =
    await response.text();

  if (!text) {
    return `Request gagal (${response.status})`;
  }

  try {
    const json =
      JSON.parse(text) as {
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

//==================================================================
// REQUEST
//==================================================================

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

//==================================================================
// BUILD CONTEXT QUERY
//==================================================================

const buildContextQuery = (
  mode: OrderMode,
  entityId: string,
): string => {
  const params =
    new URLSearchParams();

  if (mode === "TENANT") {
    params.set(
      "tenant_id",
      entityId,
    );
  } else {
    params.set(
      "unit_uuid",
      entityId,
    );
  }

  return params.toString();
};

//==================================================================
// GET ORDERS
//==================================================================

export const getOrders = async (
  fetchUrl: string,
  mode: OrderMode,
  entityId: string,
): Promise<unknown> => {
  const query =
    buildContextQuery(
      mode,
      entityId,
    );

  const separator =
    fetchUrl.includes("?")
      ? "&"
      : "?";

  return request(
    `${fetchUrl}${separator}${query}`,
  );
};

//==================================================================
// GET SINGLE ORDER
//==================================================================

export const getOrder = async (
  fetchUrl: string,
  id: string,
): Promise<unknown> => {
  const [path, query] = fetchUrl.split("?");
  const detailUrl = `${path.replace(/\/+$/, "")}/${encodeURIComponent(id)}${query ? `?${query}` : ""}`;

  return request(
    detailUrl,
  );
};

//==================================================================
// CREATE
//==================================================================

export const createOrder = async (
  saveUrl: string,
  form: OrderFormData,
  mode: OrderMode,
  entityId: string,
): Promise<unknown> => {
  const payload =
    buildOrderPayload(
      form,
      mode,
      entityId,
    );

  return request(
    saveUrl,
    {
      method: "POST",
      body: JSON.stringify(
        payload,
      ),
    },
  );
};

//==================================================================
// UPDATE
//==================================================================

export const updateOrder = async (
  saveUrl: string,
  id: string,
  form: OrderFormData,
  mode: OrderMode,
  entityId: string,
): Promise<unknown> => {
  const payload =
    buildOrderPayload(
      form,
      mode,
      entityId,
    );

  return request(
    `${saveUrl}/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(
        payload,
      ),
    },
  );
};

//==================================================================
// SEND TO KASIR
//==================================================================

export const sendOrderToKasir =
  async (
    saveUrl: string,
    id: string,
  ): Promise<unknown> => {
    return request(
      `${saveUrl}/${id}/send-to-kasir`,
      {
        method: "PATCH",
      },
    );
  };

//==================================================================
// DELETE
//==================================================================

export const deleteOrder = async (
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

//==================================================================
// DEFAULT API URL
//==================================================================

export const getDefaultOrdersUrl =
  (): string => {
    return `${getApiBase()}/api/inventory/orders`;
  };
