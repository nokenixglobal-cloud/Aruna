//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-edit\services\assembledProductEdit.service.ts
//===============================================================================

import type {
  AssembledProductDetail,
} from "../../assembled-products-detail/types/assembledProductDetail.types";

import type {
  AssembledProductEditContext,
  AssembledProductEditPayload,
  AssembledProductEditResponse,
  GetAssembledProductEditParams,
  UpdateAssembledProductEditParams,
} from "../types/assembledProductEdit.types";

/* ============================================================
   HELPERS
============================================================ */

function getErrorMessage(
  response: AssembledProductEditResponse,
  fallback: string,
): string {
  return (
    response?.message ||
    response?.error ||
    fallback
  );
}

function unwrapResponse(
  result: unknown,
): unknown {
  let current = result;

  for (let i = 0; i < 5; i++) {
    if (
      !current ||
      typeof current !== "object"
    ) {
      break;
    }

    const value =
      current as Record<
        string,
        unknown
      >;

    if (
      "data" in value &&
      value.data !== undefined &&
      value.data !== null
    ) {
      current = value.data;
      continue;
    }

    break;
  }

  return current;
}

function buildContextParams(
  context: AssembledProductEditContext,
): string {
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

  if (context.companyId) {
    params.set(
      "company_id",
      context.companyId,
    );
  }

  return params.toString();
}

/* ============================================================
   NORMALIZE DETAIL
============================================================ */

function normalizeDetail(
  raw: unknown,
): AssembledProductDetail {
  if (
    !raw ||
    typeof raw !== "object"
  ) {
    throw new Error(
      "Data produk rakitan tidak ditemukan.",
    );
  }

  const value =
    raw as Record<
      string,
      any
    >;

  const componentsSource =
    Array.isArray(value.components)
      ? value.components
      : Array.isArray(value.materials)
        ? value.materials
        : Array.isArray(value.items)
          ? value.items
          : [];

  const gallerySource =
    Array.isArray(value.gallery)
      ? value.gallery
      : Array.isArray(value.media)
        ? value.media
        : Array.isArray(value.images)
          ? value.images
          : [];

  const normalizedComponents =
    componentsSource.map(
      (item: any, index: number) => {
        const quantity =
          Number(
            item.quantity ??
            item.coefficient ??
            0,
          );

        const costPerUnit =
          Number(
            item.cost_per_unit ??
            item.unit_price ??
            item.price ??
            0,
          );

        return {
          id:
            String(
              item.id ??
              item.component_id ??
              `component-${index}`,
            ),

          product_id:
            item.product_id ??
            item.stock_id ??
            null,

          variant_id:
            item.variant_id ??
            null,

          product_name:
            item.product_name ??
            item.product?.name ??
            item.stock?.name ??
            null,

          variant_name:
            item.variant_name ??
            item.variant?.name ??
            null,

          quantity,

          cost_per_unit:
            costPerUnit,

          total_cost:
            Number(
              item.total_cost,
            ) ||
            quantity *
              costPerUnit,
					unit_id:
						item.unit_id ??
						item.selected_unit_id ??
						item.product_unit_id ??
						item.unit?.id ??
						null,
          unit_name:
            item.unit_name ??
            item.unit?.name ??
            item.product_unit_name ??
            null,
        };
      },
    );

const normalizedGallery =
  gallerySource
    .map((item: any) => {
      if (typeof item === "string") {
        return {
          url: item,
          type: "image" as const,
          name: null,
        };
      }

      const url =
        item?.url ??
        item?.file_url ??
        item?.image_url ??
        item?.media_url ??
        item?.path ??
        "";

      if (!url) {
        return null;
      }

      const rawType =
        String(
          item?.type ??
          item?.media_type ??
          item?.mime_type ??
          "",
        ).toLowerCase();

      return {
        id:
          item?.id ??
          item?.media_id,
        url,
        type: (
          rawType.includes("video") ||
          rawType.startsWith("video/")
            ? "video"
            : "image"
        ) as "image" | "video",
        name:
          item?.name ??
          item?.file_name ??
          item?.filename ??
          null,
      };
    })
    .filter(Boolean) as NonNullable<
      AssembledProductDetail["gallery"]
    >;

  const costingSource =
    value.costing ??
    value.cost ??
    value.pricing ??
    {};

const normalizedCosting = {
  overhead_value: Number(
    costingSource.overhead_value ??
    costingSource.overhead_cost ??
    value.overhead_value ??
    value.overhead_cost ??
    0,
  ),

  overhead_type:
    costingSource.overhead_type ??
    value.overhead_type ??
    "amount",

  labor_value: Number(
    costingSource.labor_value ??
    costingSource.labor_cost ??
    value.labor_value ??
    value.labor_cost ??
    0,
  ),

  labor_type:
    costingSource.labor_type ??
    value.labor_type ??
    "amount",

  profit_value: Number(
    costingSource.profit_value ??
    costingSource.profit_cost ??
    value.profit_value ??
    value.profit_cost ??
    0,
  ),

  profit_type:
    costingSource.profit_type ??
    value.profit_type ??
    "amount",

  total_cost: Number(
    costingSource.total_cost ??
    value.total_cost ??
    value.cost_estimate ??
    0,
  ),

  margin_percent: Number(
    costingSource.margin_percent ??
    value.margin_percent ??
    0,
  ),

  estimated_price: Number(
    costingSource.estimated_price ??
    value.estimated_price ??
    value.estimated_selling_price ??
    value.cost_estimate ??
    0,
  ),
};

  const componentCount =
    Number(
      value.component_count ??
      value.components_count ??
      value.material_count ??
      normalizedComponents.length,
    );

  const normalized: AssembledProductDetail = {
    ...(value as AssembledProductDetail),

    id:
      String(
        value.id,
      ),

    tenant_id:
      value.tenant_id ??
      null,

    unit_uuid:
      value.unit_uuid ??
      null,

    name:
      value.name ??
      "",

    product_category_id:
      value.product_category_id ??
      value.category_id ??
      null,

    product_category_name:
      value.product_category_name ??
      value.category_name ??
      value.product_category?.name ??
      value.category?.name ??
      null,

    product_type_id:
      value.product_type_id ??
      value.type_id ??
      null,

    brand_id:
      value.brand_id ??
      null,

    product_type_name:
      value.product_type_name ??
      value.type_name ??
      value.product_type?.name ??
      value.type?.name ??
      null,

    production_type:
      value.production_type ??
      null,

    product_unit_id:
      value.product_unit_id ??
      value.base_unit_id ??
      value.unit_id ??
      null,

    product_unit_name:
      value.product_unit_name ??
      value.base_unit_name ??
      value.unit_name ??
      value.product_unit?.name ??
      value.unit?.name ??
      null,

    product_unit_symbol:
      value.product_unit_symbol ??
      value.unit_symbol ??
      value.product_unit?.symbol ??
      value.unit?.symbol ??
      null,

    short_description:
      value.short_description ??
      "",

    description:
      value.description ??
      "",

    is_active:
      value.is_active ??
      true,

    image_url:
      value.image_url ??
      normalizedGallery[0]?.url ??
      null,

    gallery:
      normalizedGallery,

    components:
      normalizedComponents,

    component_count:
      componentCount,

    costing:
      normalizedCosting,

    cost_estimate:
      Number(
        value.cost_estimate ??
        normalizedCosting.total_cost ??
        0,
      ),

    created_at:
      value.created_at ??
      null,

    updated_at:
      value.updated_at ??
      null,
  };

  return normalized;
}

/* ============================================================
   GET DETAIL
============================================================ */

export async function getAssembledProductEdit(
  params: GetAssembledProductEditParams,
): Promise<AssembledProductDetail> {
  const {
    apiEndpoint,
    context,
    productId,
  } = params;

  if (!productId) {
    throw new Error(
      "ID produk rakitan tidak ditemukan.",
    );
  }

  if (!context.entityId) {
    throw new Error(
      "Context produk rakitan tidak ditemukan.",
    );
  }

  const query =
    buildContextParams(context);

  const url =
    `${apiEndpoint}/${encodeURIComponent(productId)}` +
    `${query ? `?${query}` : ""}`;

  console.log(
    "[Assembled Product Edit] GET:",
    url,
  );

  const response =
    await fetch(url, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

  const result =
    (await response
      .json()
      .catch(() => null)) as
      | AssembledProductEditResponse
      | null;

  console.log(
    "[Assembled Product Edit] Response:",
    result,
  );

  if (!response.ok) {
    throw new Error(
      getErrorMessage(
        result ?? {},
        `Gagal mengambil data produk rakitan. (${response.status})`,
      ),
    );
  }

  const data =
    unwrapResponse(result);

  const product =
    normalizeDetail(data);

  if (!product.id) {
    throw new Error(
      "ID produk rakitan tidak ditemukan pada response.",
    );
  }

  console.log(
    "[Assembled Product Edit] Normalized detail:",
    product,
  );

  return product;
}

/* ============================================================
   UPDATE
============================================================ */

export async function updateAssembledProduct(
  params: UpdateAssembledProductEditParams,
): Promise<AssembledProductDetail> {
  const {
    apiEndpoint,
    context,
    productId,
    payload,
  } = params;

  if (!productId) {
    throw new Error(
      "ID produk rakitan tidak ditemukan.",
    );
  }

  if (!context.entityId) {
    throw new Error(
      "Context produk rakitan tidak ditemukan.",
    );
  }

  const query =
    buildContextParams(context);

  const url =
    `${apiEndpoint}/${encodeURIComponent(productId)}` +
    `${query ? `?${query}` : ""}`;

  console.log(
    "[Assembled Product Edit] UPDATE:",
    {
      url,
      payload,
    },
  );

  const response =
    await fetch(url, {
      method: "PUT",
      credentials: "include",
      headers: {
        "Content-Type":
          "application/json",
      },
      body: JSON.stringify(payload),
    });

  const result =
    (await response
      .json()
      .catch(() => null)) as
      | AssembledProductEditResponse
      | null;

  console.log(
    "[Assembled Product Edit] UPDATE Response:",
    result,
  );

  if (!response.ok) {
    throw new Error(
      getErrorMessage(
        result ?? {},
        `Gagal memperbarui produk rakitan. (${response.status})`,
      ),
    );
  }

  const data =
    unwrapResponse(result);

  if (
    data &&
    typeof data === "object" &&
    "id" in data
  ) {
    return normalizeDetail(data);
  }

  return getAssembledProductEdit({
    apiEndpoint,
    context,
    productId,
  });
}

/* ============================================================
   BUILD PAYLOAD
============================================================ */

export function buildAssembledProductEditPayload(
  form: {
    categoryId: string;
    productTypeId: string;
    brandId: string;
    name: string;
    productionType: string;
    baseUnit: string;
    shortDescription: string;
    description: string;

    gallery: {
      id?: string;
      url: string;
      type?: "image" | "video";
      name?: string | null;
    }[];

    materials: {
      id?: string;
      stock_id?: string | null;
      product_id?: string | null;
      variant_id?: string | null;
      selected_unit_id?: string | null;
      unit_name?: string | null;
      coefficient: number;
      unit_price: number;
      product_name?: string | null;
      variant_name?: string | null;
    }[];

    overheadValue: number;
    overheadType: "amount" | "percent";

    laborValue: number;
    laborType: "amount" | "percent";

    profitValue: number;
    profitType: "amount" | "percent";

    totalCost: number;
    estimatedPrice: number;

    marginPercent?: number;
  },
  context: AssembledProductEditContext,
): AssembledProductEditPayload {
  const materials =
    form.materials
      .filter(
        (item) =>
          Boolean(
            item.product_id ||
            item.variant_id,
          ),
      )
      .map((item) => ({
        product_id:
          item.product_id ??
          "",

        variant_id:
          item.variant_id ??
          undefined,

        quantity:
          Number(
            item.coefficient,
          ) || 0,

        cost_per_unit:
          Number(
            item.unit_price,
          ) || 0,

        unit_name:
          item.unit_name ??
          null,
      }));

  const costing = {
    overhead_value:
      Number(
        form.overheadValue,
      ) || 0,

    overhead_type:
      form.overheadType,

    labor_value:
      Number(
        form.laborValue,
      ) || 0,

    labor_type:
      form.laborType,

    profit_value:
      Number(
        form.profitValue,
      ) || 0,

    profit_type:
      form.profitType,

    total_cost:
      Number(
        form.totalCost,
      ) || 0,

    margin_percent:
      Number(
        form.marginPercent,
      ) || 0,

    estimated_price:
      Number(
        form.estimatedPrice,
      ) || 0,
  };

  const payload: AssembledProductEditPayload = {
    name:
      form.name.trim(),

    product_category_id:
      form.categoryId || null,

    product_type_id:
      form.productTypeId,

    brand_id:
      form.brandId || null,

    production_type:
      form.productionType,

    product_unit_id:
      form.baseUnit || null,

    short_description:
      form.shortDescription.trim(),

    description:
      form.description.trim(),

    gallery:
      form.gallery,

    image_url:
      form.gallery[0]?.url ??
      null,

    materials,

    costing,
  };

  return payload;
}
