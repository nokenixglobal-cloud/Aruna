//======================================================
// apps/web/shared/unit-features/products/product-variants/services/productVariants.service.ts
//======================================================

import type {
  Product,
  ProductVariant,
  ProductVariantsPayload,
} from "../types/productVariants.types";

import type { ProductUnit } from "../../products-create/types/productCreate.types";

import {
  normalizeProductVariantsResponse,
  normalizeVariants,
} from "../utils/productVariants.utils";

/* ======================================================
   TYPES
====================================================== */

interface ProductVariantsResponse {
  data?: Product;
  message?: string;
}

interface ServiceOptions {
  signal?: AbortSignal;
}

/* ======================================================
   INTERNAL FETCH
====================================================== */

async function request<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(url, {
    credentials: "include",
    ...options,
  });

  let json: unknown = null;

  try {
    json = await response.json();
  } catch {
    json = null;
  }

  if (!response.ok) {
    console.error(
      "API ERROR:",
      response.status,
      json
    );

    let message =
      "Terjadi kesalahan saat menghubungi server.";

    if (
      typeof json === "object" &&
      json !== null &&
      "message" in json
    ) {
      const apiMessage = (
        json as {
          message?: unknown;
        }
      ).message;

      if (Array.isArray(apiMessage)) {
        message = apiMessage
          .map(String)
          .join(", ");
      } else if (
        typeof apiMessage === "string"
      ) {
        message = apiMessage;
      }
    }

    throw new Error(
      `${message} (HTTP ${response.status})`
    );
  }

  return json as T;
}

/* ======================================================
   GET PRODUCT + VARIANTS
====================================================== */
export async function getProductVariants({
  apiEndpoint,
  productId,
  mode,
  tenantId,
  unitUuid,
  signal,
}: {
  apiEndpoint: string;
  productId: string;
  mode: "TENANT" | "UNIT";
  tenantId?: string;
  unitUuid?: string;
} & ServiceOptions): Promise<Product> {
  const url = new URL(
    `${apiEndpoint}/${productId}`,
    window.location.origin
  );

  if (mode === "TENANT" && tenantId) {
    url.searchParams.set(
      "tenant_id",
      tenantId
    );
  }

  if (mode === "UNIT" && unitUuid) {
    url.searchParams.set(
      "unit_uuid",
      unitUuid
    );
  }

  const response =
    await request<ProductVariantsResponse>(
      url.toString(),
      {
        method: "GET",
        signal,
      }
    );

  const product =
    response.data ?? (response as unknown as Product);

  return {
    ...product,
    variants: normalizeVariants(
      product.variants,
      product.base_unit_id
        ? String(product.base_unit_id)
        : undefined
    ),
  };
}
/* ======================================================
   GET PRODUCT UNITS
====================================================== */

export async function getProductUnits({
  apiBaseUrl,
  mode,
  tenantId,
  unitUuid,
  signal,
}: {
  apiBaseUrl: string;
  mode: "TENANT" | "UNIT";
  tenantId?: string;
  unitUuid?: string;
} & ServiceOptions): Promise<ProductUnit[]> {
  let url = "";

  if (mode === "TENANT" && tenantId) {
    url =
      `${apiBaseUrl}/product-unit-configuration/tenant/${encodeURIComponent(
        tenantId
      )}/product-units/configuration`;
  }

  if (mode === "UNIT" && unitUuid) {
    url =
      `${apiBaseUrl}/product-unit-configuration/unit/${encodeURIComponent(
        unitUuid
      )}/product-units/configuration`;
  }

  if (!url) {
    return [];
  }

  const response =
    await request<unknown>(
      url,
      {
        method: "GET",
        signal,
      }
    );

  let data: unknown[] = [];

  if (Array.isArray(response)) {
    data = response;
  } else if (
    response &&
    typeof response === "object" &&
    "data" in response
  ) {
    const responseData = (
      response as {
        data?: unknown;
      }
    ).data;

    if (Array.isArray(responseData)) {
      data = responseData;
    }
  }

  const units = data
    .map(
      (item): ProductUnit | null => {
        if (
          !item ||
          typeof item !== "object"
        ) {
          return null;
        }

        const unit =
          item as {
            id?: unknown;
            name?: unknown;
            code?: unknown;
            symbol?: unknown;
          };

        const id =
          unit.id !== undefined &&
          unit.id !== null
            ? String(unit.id)
            : "";

        const name =
          unit.name !== undefined &&
          unit.name !== null
            ? String(unit.name)
            : "";

        if (!id || !name) {
          return null;
        }

        let symbol:
          | string
          | null
          | undefined;

        if (
          unit.symbol !== undefined &&
          unit.symbol !== null
        ) {
          symbol =
            String(unit.symbol);
        } else if (
          unit.code !== undefined &&
          unit.code !== null
        ) {
          symbol =
            String(unit.code);
        } else {
          symbol = null;
        }

        return {
          id,
          name,
          symbol,
        };
      }
    )
    .filter(
      (
        unit
      ): unit is ProductUnit =>
        unit !== null
    );

  return units;
}
/* ======================================================
   SAVE VARIANTS
====================================================== */

export async function saveProductVariants({
  apiEndpoint,
  productId,
  mode,
  tenantId,
  unitUuid,
  payload,
  signal,
}: {
  apiEndpoint: string;
  productId: string;
  mode: "TENANT" | "UNIT";
  tenantId?: string;
  unitUuid?: string;
  payload: ProductVariantsPayload;
} & ServiceOptions): Promise<void> {
  const finalPayload = {
    ...payload,
    product_id: productId,
  };

  const url = new URL(
    `${apiEndpoint}/${productId}/variants/bulk`,
    window.location.origin
  );

  if (mode === "TENANT" && tenantId) {
    url.searchParams.set(
      "tenant_id",
      tenantId
    );
  }

  if (mode === "UNIT" && unitUuid) {
    url.searchParams.set(
      "unit_uuid",
      unitUuid
    );
  }

  await request(
    url.toString(),
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(finalPayload),
      signal,
    }
  );
}

/* ======================================================
   HELPERS
====================================================== */

/**
 * Mengambil variant dari product response.
 * Tetap dinormalisasi di service layer agar UI selalu
 * menerima bentuk data yang konsisten.
 */
export function getProductVariantList(
  product: Product | null | undefined
): ProductVariant[] {
  return normalizeVariants(
    product?.variants
  );
}

