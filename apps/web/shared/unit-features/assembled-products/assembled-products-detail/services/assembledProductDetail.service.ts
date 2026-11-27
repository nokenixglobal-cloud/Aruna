//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-detail\services\assembledProductDetail.service.ts
//===============================================================================

import type {
  AssembledProductDetail,
  AssembledProductDetailContext,
} from "../types/assembledProductDetail.types";

/* ============================================================
   RESPONSE
============================================================ */

type AssembledProductDetailResponse = {
  data?: unknown;
  message?: string;
  error?: string;
};

/* ============================================================
   PARAMS
============================================================ */

export type GetAssembledProductDetailParams = {
  apiEndpoint: string;
  context: AssembledProductDetailContext;
  productId: string;
};

/* ============================================================
   ARRAY
============================================================ */

function getArrayData(
  value: unknown,
): unknown[] {
  if (
    value &&
    typeof value === "object" &&
    "data" in value
  ) {
    const data = (
      value as {
        data?: unknown;
      }
    ).data;

    return Array.isArray(data)
      ? data
      : [];
  }

  return Array.isArray(value)
    ? value
    : [];
}

/* ============================================================
   IMAGE URL
============================================================ */

function resolveImageUrl(
  imageUrl:
    | string
    | null
    | undefined,
  apiEndpoint: string,
): string | null {
  if (!imageUrl) {
    return null;
  }

  const value =
    String(imageUrl).trim();

  if (!value) {
    return null;
  }

  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("data:") ||
    value.startsWith("blob:")
  ) {
    return value;
  }

  try {
    const apiOrigin =
      new URL(apiEndpoint).origin;

    if (
      value.startsWith("/")
    ) {
      return `${apiOrigin}${value}`;
    }

    return `${apiOrigin}/${value}`;
  } catch {
    return value;
  }
}

/* ============================================================
   GALLERY
============================================================ */

function normalizeGallery(
  gallery: unknown,
  apiEndpoint: string,
) {
  if (
    !Array.isArray(gallery)
  ) {
    return [];
  }

  return gallery
    .map((item) => {
      if (
        typeof item ===
        "string"
      ) {
        const url =
          resolveImageUrl(
            item,
            apiEndpoint,
          );

        return url
          ? {
              url,
              type: "image" as const,
            }
          : null;
      }

      if (
        !item ||
        typeof item !==
          "object"
      ) {
        return null;
      }

      const data =
        item as {
          id?: unknown;
          url?: unknown;
          image_url?: unknown;
          type?: unknown;
          media_type?: unknown;
          name?: unknown;
        };

      const rawUrl =
        data.url ??
        data.image_url;

      const url =
        resolveImageUrl(
          rawUrl
            ? String(rawUrl)
            : null,
          apiEndpoint,
        );

      if (!url) {
        return null;
      }

      const rawType =
        String(
          data.type ??
            data.media_type ??
            "",
        ).toLowerCase();

      return {
        id:
          data.id !==
          undefined
            ? String(
                data.id,
              )
            : undefined,

        url,

        type:
          rawType ===
            "video" ||
          rawType.startsWith(
            "video/",
          )
            ? ("video" as const)
            : ("image" as const),

        name:
          data.name !==
          undefined &&
          data.name !== null
            ? String(
                data.name,
              )
            : null,
      };
    })
    .filter(
      (
        item,
      ): item is NonNullable<
        typeof item
      > => Boolean(item),
    );
}

/* ============================================================
   NORMALIZE COMPONENTS
============================================================ */

function normalizeComponents(
  components: unknown,
): AssembledProductDetail["components"] {
  const data =
    getArrayData(
      components,
    );

  return data.map(
    (item, index) => {
      const value =
        item as {
          id?: unknown;
          product_id?: unknown;
          variant_id?: unknown;
          product_name?: unknown;
          variant_name?: unknown;
          quantity?: unknown;
          coefficient?: unknown;
          cost_per_unit?: unknown;
          unit_price?: unknown;
          total_cost?: unknown;
          unit_name?: unknown;
        };

      const quantity =
        Number(
          value.quantity ??
            value.coefficient ??
            0,
        );

      const costPerUnit =
        Number(
          value.cost_per_unit ??
            value.unit_price ??
            0,
        );

      const totalCost =
        Number(
          value.total_cost ??
            quantity *
              costPerUnit,
        );

      return {
        id:
          String(
            value.id ??
              `component-${index}`,
          ),

        product_id:
          value.product_id !=
          null
            ? String(
                value.product_id,
              )
            : null,

        variant_id:
          value.variant_id !=
          null
            ? String(
                value.variant_id,
              )
            : null,

        product_name:
          value.product_name !=
          null
            ? String(
                value.product_name,
              )
            : null,

        variant_name:
          value.variant_name !=
          null
            ? String(
                value.variant_name,
              )
            : null,

        quantity:
          Number.isFinite(
            quantity,
          )
            ? quantity
            : 0,

        cost_per_unit:
          Number.isFinite(
            costPerUnit,
          )
            ? costPerUnit
            : 0,

        total_cost:
          Number.isFinite(
            totalCost,
          )
            ? totalCost
            : 0,

        unit_name:
          value.unit_name !=
          null
            ? String(
                value.unit_name,
              )
            : null,
      };
    },
  );
}

/* ============================================================
   NORMALIZE COSTING
============================================================ */

function normalizeCosting(
  costing: unknown,
) {
  if (
    !costing ||
    typeof costing !==
      "object"
  ) {
    return undefined;
  }

  const value =
    costing as {
      overhead_value?: unknown;
      overhead_type?: unknown;
      labor_value?: unknown;
      labor_type?: unknown;
      profit_value?: unknown;
      profit_type?: unknown;
      total_cost?: unknown;
      margin_percent?: unknown;
      estimated_price?: unknown;
    };

  return {
    overhead_value:
      value.overhead_value !=
      null
        ? Number(
            value.overhead_value,
          )
        : null,

    overhead_type:
      value.overhead_type ===
      "percent"
        ? ("percent" as const)
        : ("amount" as const),

    labor_value:
      value.labor_value !=
      null
        ? Number(
            value.labor_value,
          )
        : null,

    labor_type:
      value.labor_type ===
      "percent"
        ? ("percent" as const)
        : ("amount" as const),

    profit_value:
      value.profit_value !=
      null
        ? Number(
            value.profit_value,
          )
        : null,

    profit_type:
      value.profit_type ===
      "percent"
        ? ("percent" as const)
        : ("amount" as const),

    total_cost:
      Number(
        value.total_cost ??
          0,
      ),

    margin_percent:
      Number(
        value.margin_percent ??
          0,
      ),

    estimated_price:
      Number(
        value.estimated_price ??
          0,
      ),
  };
}

/* ============================================================
   NORMALIZE PRODUCT
============================================================ */

function normalizeProduct(
  item: unknown,
  apiEndpoint: string,
): AssembledProductDetail {
  const value =
    item as {
      id?: unknown;

      tenant_id?: unknown;
      unit_uuid?: unknown;

      name?: unknown;

      product_category_id?: unknown;
      category_id?: unknown;
      product_category_name?: unknown;
      brand_id?: unknown;
      brand_name?: unknown;
      category_name?: unknown;

      product_type_id?: unknown;
      product_type_name?: unknown;
      type_name?: unknown;

      production_type?: unknown;

      product_unit_id?: unknown;
      product_unit_name?: unknown;
      product_unit_symbol?: unknown;
      unit_name?: unknown;

      short_description?: unknown;
      description?: unknown;

      is_active?: unknown;

      image_url?: unknown;

      gallery?: unknown;
      media?: unknown;

      components?: unknown;
      materials?: unknown;

      component_count?: unknown;
      total_weight_kg?: unknown;
      weight_complete?: unknown;

      costing?: unknown;

      cost_estimate?: unknown;

      created_at?: unknown;
      updated_at?: unknown;
    };

	const components =
		normalizeComponents(
			value.components ??
				value.materials,
		) ?? [];

  const imageUrl =
    resolveImageUrl(
      value.image_url
        ? String(
            value.image_url,
          )
        : null,
      apiEndpoint,
    );

  const gallery =
    normalizeGallery(
      value.gallery ??
        value.media,
      apiEndpoint,
    );

  return {
    id: String(
      value.id ?? "",
    ),

    tenant_id:
      value.tenant_id !=
      null
        ? String(
            value.tenant_id,
          )
        : null,

    unit_uuid:
      value.unit_uuid !=
      null
        ? String(
            value.unit_uuid,
          )
        : null,

    name: String(
      value.name ?? "",
    ),

    product_category_id:
      value.product_category_id ??
      value.category_id
        ? String(
            value.product_category_id ??
              value.category_id,
          )
        : null,

    product_category_name:
      value.product_category_name ??
      value.category_name
        ? String(
            value.product_category_name ??
              value.category_name,
          )
        : null,

    brand_id:
      value.brand_id != null
        ? String(value.brand_id)
        : null,

    brand_name:
      value.brand_name != null
        ? String(value.brand_name)
        : null,

    product_type_id:
      value.product_type_id !=
      null
        ? String(
            value.product_type_id,
          )
        : null,

    product_type_name:
      value.product_type_name ??
      value.type_name
        ? String(
            value.product_type_name ??
              value.type_name,
          )
        : null,

    production_type:
      value.production_type !=
      null
        ? String(
            value.production_type,
          )
        : null,

    product_unit_id:
      value.product_unit_id !=
      null
        ? String(
            value.product_unit_id,
          )
        : null,

    product_unit_name:
      value.product_unit_name ??
      value.unit_name
        ? String(
            value.product_unit_name ??
              value.unit_name,
          )
        : null,

    product_unit_symbol:
      value.product_unit_symbol !=
      null
        ? String(
            value.product_unit_symbol,
          )
        : null,

    short_description:
      value.short_description !=
      null
        ? String(
            value.short_description,
          )
        : null,

    description:
      value.description !=
      null
        ? String(
            value.description,
          )
        : null,

    is_active:
      value.is_active !==
      false,

    image_url:
      imageUrl,

    gallery:
      gallery.length > 0
        ? gallery
        : imageUrl
          ? [
              {
                url:
                  imageUrl,
                type:
                  "image" as const,
              },
            ]
          : [],

    components,

    component_count:
      Number(
        value.component_count ??
          components.length,
      ),

    total_weight_kg:
      Number(value.total_weight_kg ?? 0),

    weight_complete:
      value.weight_complete === true,

    costing:
      normalizeCosting(
        value.costing,
      ),

    cost_estimate:
      value.cost_estimate !=
      null
        ? Number(
            value.cost_estimate,
          )
        : null,

    created_at:
      value.created_at !=
      null
        ? String(
            value.created_at,
          )
        : null,

    updated_at:
      value.updated_at !=
      null
        ? String(
            value.updated_at,
          )
        : null,
  };
}

/* ============================================================
   GET DETAIL
============================================================ */

export async function getAssembledProductDetail({
  apiEndpoint,
  context,
  productId,
}: GetAssembledProductDetailParams): Promise<AssembledProductDetail> {
  if (!context.entityId) {
    throw new Error(
      context.mode ===
        "TENANT"
        ? "Tenant aktif belum tersedia."
        : "Unit usaha aktif belum tersedia.",
    );
  }

  if (!productId) {
    throw new Error(
      "ID produk rakitan tidak tersedia.",
    );
  }

  const params =
    new URLSearchParams();

  if (
    context.mode ===
    "TENANT"
  ) {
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

  const url =
    `${apiEndpoint}/${encodeURIComponent(
      productId,
    )}?${params.toString()}`;

  const response =
    await fetch(
      url,
      {
        credentials:
          "include",
        cache: "no-store",
      },
    );

  const result =
    (await response
      .json()
      .catch(
        () => null,
      )) as
      | AssembledProductDetailResponse
      | null;

  if (!response.ok) {
    throw new Error(
      result?.message ||
        result?.error ||
        `Gagal memuat detail produk rakitan (${response.status})`,
    );
  }

  const rawData =
    result?.data ??
    result;

  if (
    !rawData ||
    typeof rawData !==
      "object"
  ) {
    throw new Error(
      "Data produk rakitan tidak ditemukan.",
    );
  }

  const product =
    normalizeProduct(
      rawData,
      apiEndpoint,
    );

  if (!product.id) {
    throw new Error(
      "ID produk rakitan tidak ditemukan.",
    );
  }

  return product;
}
