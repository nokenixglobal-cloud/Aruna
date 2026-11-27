//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-create\services\assembledProductCreate.service.ts
//===============================================================================

import type {
  AssembledProductCreateContext,
  CreateAssembledProductPayload,
  ProductType,
  ProductUnit,
  Category,
} from "../types/assembledProductCreate.types";

/* ============================================================
   RESPONSE
============================================================ */

async function parseResponse<T>(
  response: Response,
): Promise<T> {
  if (!response.ok) {
    const errorText =
      await response.text();

    throw new Error(
      errorText ||
        `Request failed with status ${response.status}`,
    );
  }

  return response.json();
}

/* ============================================================
   ARRAY DATA
============================================================ */

function getArrayData(
  json: unknown,
): unknown[] {
  if (
    json &&
    typeof json === "object" &&
    "data" in json
  ) {
    const data = (
      json as {
        data?: unknown;
      }
    ).data;

    if (Array.isArray(data)) {
      return data;
    }
  }

  return Array.isArray(json)
    ? json
    : [];
}

/* ============================================================
   OWNERSHIP PARAMS
============================================================ */

function getOwnershipParams(
  context: AssembledProductCreateContext,
): URLSearchParams {
  if (!context.entityId) {
    throw new Error(
      context.mode === "TENANT"
        ? "Tenant aktif belum tersedia."
        : "Unit usaha aktif belum tersedia.",
    );
  }

  const params =
    new URLSearchParams();

  if (context.mode === "TENANT") {
    params.set(
      "tenant_id",
      context.entityId,
    );
  } else {
    params.set(
      "unit_uuid",
      context.entityId,
    );
  }

  return params;
}

/* ============================================================
   MASTER
============================================================ */

export async function loadAssembledProductMasters({
  apiBaseUrl,
  context,
}: {
  apiBaseUrl: string;
  context: AssembledProductCreateContext;
}) {
  const params =
    getOwnershipParams(context);

  const [
    categoriesMaster,
    typesMaster,
    brandsMaster,
    productUnits,
  ] = await Promise.all([
    fetchProductCategories(
      apiBaseUrl,
      params,
    ),

    fetchProductTypes(
      apiBaseUrl,
      params,
    ),

    fetchBrandConfiguration(apiBaseUrl, context),

    fetchProductUnits(
      apiBaseUrl,
      context,
    ),
  ]);

  return {
    categoriesMaster,
    typesMaster,
    brandsMaster,
    productUnits,
  };
}

async function fetchBrandConfiguration(
  apiBaseUrl: string,
  context: AssembledProductCreateContext,
): Promise<{ value: string; label: string }[]> {
  const scopePath = context.mode === "TENANT" ? "tenant" : "unit";
  const endpoint = `${apiBaseUrl}/products/${scopePath}/${encodeURIComponent(context.entityId)}/brands/configuration`;
  const response = await fetch(endpoint, {
    credentials: "include",
    cache: "no-store",
  });
  const json = await parseResponse<unknown>(response);

  return getArrayData(json)
    .map((brand) => {
      const item = brand as { id?: unknown; name?: unknown; is_active?: unknown };
      return {
        value: String(item.id ?? ""),
        label: String(item.name ?? ""),
        active: item.is_active !== false,
      };
    })
    .filter((brand) => brand.value && brand.label && brand.active)
    .map(({ value, label }) => ({ value, label }));
}

/* ============================================================
   PRODUCT CATEGORIES
============================================================ */

async function fetchProductCategories(
  apiBaseUrl: string,
  params: URLSearchParams,
): Promise<Category[]> {
  const response = await fetch(
    `${apiBaseUrl}/productions/product-categories-configuration?${params.toString()}`,
    {
      credentials: "include",
      cache: "no-store",
    },
  );

  const json =
    await parseResponse<unknown>(
      response,
    );

  const data =
    getArrayData(json);

  return data.map((category) => {
    const item =
      category as {
        id?: unknown;
        name?: unknown;
        code?: unknown;
        description?: unknown;
        icon?: unknown;
      };

    return {
      id: String(
        item.id ?? "",
      ),

      name: String(
        item.name ?? "",
      ),

      code:
        item.code !== undefined &&
        item.code !== null
          ? String(item.code)
          : null,

      description:
        item.description !== undefined &&
        item.description !== null
          ? String(item.description)
          : null,

      icon:
        item.icon !== undefined &&
        item.icon !== null
          ? String(item.icon)
          : null,
    };
  });
}

/* ============================================================
   PRODUCT TYPES
============================================================ */

async function fetchProductTypes(
  apiBaseUrl: string,
  params: URLSearchParams,
): Promise<ProductType[]> {
  const response = await fetch(
    `${apiBaseUrl}/productions/product-types-configuration?${params.toString()}`,
    {
      credentials: "include",
      cache: "no-store",
    },
  );

  const json =
    await parseResponse<unknown>(
      response,
    );

  const data =
    getArrayData(json);

  return data.map((type) => {
    const item =
      type as {
        id?: unknown;
        name?: unknown;
        code?: unknown;
        description?: unknown;
        icon?: unknown;
        product_category_configuration_id?: unknown;
      };

    return {
      id: String(
        item.id ?? "",
      ),

      name: String(
        item.name ?? "",
      ),

      code:
        item.code !== undefined &&
        item.code !== null
          ? String(item.code)
          : null,

      description:
        item.description !== undefined &&
        item.description !== null
          ? String(item.description)
          : null,

      icon:
        item.icon !== undefined &&
        item.icon !== null
          ? String(item.icon)
          : null,

      product_category_configuration_id:
        String(
          item.product_category_configuration_id ??
            "",
        ),
    };
  });
}

/* ============================================================
   PRODUCT UNITS
============================================================ */

async function fetchProductUnits(
  apiBaseUrl: string,
  context: AssembledProductCreateContext,
): Promise<ProductUnit[]> {
  if (!context.entityId) {
    throw new Error(
      context.mode === "TENANT"
        ? "Tenant aktif belum tersedia."
        : "Unit usaha aktif belum tersedia.",
    );
  }

  const endpoint =
    context.mode === "TENANT"
      ? `${apiBaseUrl}/product-unit-configuration/tenant/${encodeURIComponent(
          context.entityId,
        )}/product-units/configuration`
      : `${apiBaseUrl}/product-unit-configuration/unit/${encodeURIComponent(
          context.entityId,
        )}/product-units/configuration`;

  const response =
    await fetch(
      endpoint,
      {
        credentials: "include",
        cache: "no-store",
      },
    );

  const json =
    await parseResponse<unknown>(
      response,
    );

  const data =
    getArrayData(json);

  return data.map((unit) => {
    const item =
      unit as {
        id?: unknown;
        name?: unknown;
        code?: unknown;
      };

    return {
      id: String(
        item.id ?? "",
      ),

      name: String(
        item.name ?? "",
      ),

      symbol:
        item.code !== undefined &&
        item.code !== null
          ? String(item.code)
          : null,
    };
  });
}

/* ============================================================
   STOCK URL
============================================================ */

export function getAssembledProductStockUrl({
  apiBaseUrl,
  context,
}: {
  apiBaseUrl: string;
  context: AssembledProductCreateContext;
}): string {
  if (!context.entityId) {
    return "";
  }

  const params =
    getOwnershipParams(context);

  return `${apiBaseUrl}/products?${params.toString()}`;
}

/* ============================================================
   CREATE
============================================================ */

export async function createAssembledProduct({
  apiBaseUrl,
  payload,
}: {
  apiBaseUrl: string;
  payload: CreateAssembledProductPayload;
}) {
  const response = await fetch(
    `${apiBaseUrl}/assembled-products`,
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json",
      },

      credentials: "include",

      body: JSON.stringify(
        payload,
      ),
    },
  );

  return parseResponse<{
    data?: {
      id?: string;
    };

    id?: string;
  }>(response);
}

/* ============================================================
   GALLERY
   MULTIPLE IMAGE / VIDEO
============================================================ */

export async function uploadAssembledProductImages({
  apiBaseUrl,
  assembledProductId,
  files,
}: {
  apiBaseUrl: string;
  assembledProductId: string;
  files: File[];
}) {
  if (
    !assembledProductId
  ) {
    throw new Error(
      "ID produk rakitan tidak tersedia.",
    );
  }

  if (
    !files ||
    files.length === 0
  ) {
    return {
      success: true,
      files: [],
      gallery: [],
      count: 0,
    };
  }

  const formData =
    new FormData();

  for (const file of files) {
    if (
      !file ||
      !file.type
    ) {
      continue;
    }

    const isImage =
      file.type.startsWith(
        "image/",
      );

    const isVideo =
      file.type.startsWith(
        "video/",
      );

    if (
      !isImage &&
      !isVideo
    ) {
      throw new Error(
        `Format file tidak didukung: ${file.name}`,
      );
    }

    formData.append(
      "files",
      file,
    );
  }

  const response =
    await fetch(
      `${apiBaseUrl}/upload/assembled-product-images?assembledProductId=${encodeURIComponent(
        assembledProductId,
      )}`,
      {
        method: "POST",

        credentials: "include",

        body: formData,
      },
    );

  return parseResponse<{
    success: boolean;

    files?: string[];

    image_url?: string | null;

    gallery?: string[];

    count?: number;

    replaced?: boolean;
  }>(response);
}
