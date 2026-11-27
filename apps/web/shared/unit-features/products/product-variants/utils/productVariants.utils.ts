//======================================================
// apps/web/shared/unit-features/products/product-variants/utils/productVariants.utils.ts
//======================================================

import type {
  Product,
  ProductVariant,
  ProductVariantAttributes,
  ProductVariantUnit,
  ProductVariantStats,
} from "../types/productVariants.types";

function toLocalDateInput(value?: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function toIsoDate(value?: string | null, endOfDay = false): string | null {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  const date = endOfDay
    ? new Date(year, month - 1, day, 23, 59, 59, 999)
    : new Date(year, month - 1, day, 0, 0, 0, 0);
  return Number.isFinite(date.getTime()) ? date.toISOString() : null;
}

/* ======================================================
   DEFAULT VALUES
====================================================== */

export function createEmptyVariant(): ProductVariant {
  return {
    name: "",
    sku: "",
    barcode: "",
    warehouse_id: "",
    showcase_id: "",
    base_unit_id: "",
    cost_price: "",
    price: "",
    discount_price: "",
    discount_start_at: "",
    discount_end_at: "",
    stock: "0",
    min_stock: "0",
    attributes: {},
    useConversion: false,
    units: [],
  };
}

export function createEmptyUnit(): ProductVariantUnit {
  return {
    unit_id: "",
    conversion: "",
    sku: "",
    barcode: "",
    cost_price: "",
    price: "",
    is_base: false,
  };
}

export function createBaseUnit(
  baseUnitId: string | undefined
): ProductVariantUnit | null {
  if (!baseUnitId) {
    return null;
  }

  return {
    unit_id: baseUnitId,
    conversion: 1,
    sku: "",
    barcode: "",
    cost_price: "",
    price: "",
    is_base: true,
  };
}
/* ======================================================
   NORMALIZATION
====================================================== */

export function normalizeVariant(
  variant: Partial<ProductVariant> & {
    stocks?: Array<{
      warehouse_id?: string;
      warehouse_name?: string;
      qty?: number | string;
    }>;
  } | null | undefined
): ProductVariant {
  return {
    id: variant?.id,

    name:
      variant?.name || "",

    sku:
      variant?.sku || "",

    barcode:
      variant?.barcode || "",

    warehouse_id:
      variant?.warehouse_id ||
      variant?.stocks?.[0]?.warehouse_id ||
      "",
    showcase_id:
      variant?.showcase_id ||
      "",
    base_unit_id:
      variant?.base_unit_id || "",

    cost_price:
      variant?.cost_price === null ||
      variant?.cost_price === undefined
        ? ""
        : String(
            Number(variant.cost_price)
          ),

    price:
      variant?.price === null ||
      variant?.price === undefined
        ? ""
        : String(
            Number(variant.price)
          ),

    discount_price: variant?.discount_price == null ? "" : String(Number(variant.discount_price)),
    discount_start_at: toLocalDateInput(variant?.discount_start_at),
    discount_end_at: toLocalDateInput(variant?.discount_end_at),

    stock:
      variant?.stock === null ||
      variant?.stock === undefined
        ? "0"
        : String(variant.stock),

    min_stock:
      variant?.min_stock === null ||
      variant?.min_stock === undefined
        ? "0"
        : String(variant.min_stock),

    attributes:
      normalizeAttributes(
        variant?.attributes
      ),

    useConversion:
      Boolean(
        variant?.useConversion
      ),

    units:
      normalizeUnits(
        variant?.units
      ),
  };
}

export function normalizeVariants(
  variants:
    | Partial<ProductVariant>[]
    | null
    | undefined,
  productBaseUnitId?: string | null
): ProductVariant[] {
  if (!variants?.length) {
    return [
      {
        ...createEmptyVariant(),
        base_unit_id:
          productBaseUnitId
            ? String(productBaseUnitId)
            : "",
      },
    ];
  }

  return variants.map((variant) =>
    normalizeVariant({
      ...variant,
      base_unit_id:
        variant?.base_unit_id ||
        productBaseUnitId ||
        "",
    })
  );
}

export function normalizeAttributes(
  attributes:
    | ProductVariantAttributes
    | null
    | undefined
): ProductVariantAttributes {
  if (!attributes) {
    return {};
  }

  return Object.entries(
    attributes
  ).reduce<ProductVariantAttributes>(
    (
      result,
      [key, value]
    ) => {
      if (
        value !== null &&
        value !== undefined
      ) {
        result[key] =
          String(value);
      }

      return result;
    },
    {}
  );
}

export function normalizeUnits(
  units:
    | Partial<ProductVariantUnit>[]
    | null
    | undefined
): ProductVariantUnit[] {
  if (!units?.length) {
    return [];
  }

  return units.map(
    (unit) => ({
      unit_id:
        unit?.unit_id || "",

      conversion:
        unit?.conversion === null ||
        unit?.conversion === undefined
          ? ""
          : unit.conversion,

      sku:
        unit?.sku || "",

      barcode:
        unit?.barcode || "",

      cost_price:
        unit?.cost_price === null ||
        unit?.cost_price === undefined
          ? ""
          : unit.cost_price,

      price:
        unit?.price === null ||
        unit?.price === undefined
          ? ""
          : unit.price,

      /*
       * Hanya untuk kompatibilitas
       * data lama.
       *
       * Satuan dasar tetap ditentukan
       * oleh ProductVariant.base_unit_id.
       */
      is_base:
        Boolean(unit?.is_base),
    })
  );
}

/* ======================================================
   NUMERIC HELPERS
====================================================== */

export function toNumber(
  value:
    | number
    | string
    | null
    | undefined,
  fallback = 0
): number {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return fallback;
  }

  if (
    typeof value === "number"
  ) {
    return Number.isFinite(value)
      ? value
      : fallback;
  }

  const raw =
    String(value).trim();

  if (!raw) {
    return fallback;
  }

  const normalized =
    raw.includes(",")
      ? raw
          .replace(/\./g, "")
          .replace(",", ".")
      : raw;

  const parsed =
    Number(normalized);

  return Number.isFinite(parsed)
    ? parsed
    : fallback;
}

export function formatNumber(
  value:
    | number
    | string
    | null
    | undefined
): string {
  return toNumber(
    value
  ).toLocaleString(
    "id-ID"
  );
}

export function formatRupiah(
  value:
    | number
    | string
    | null
    | undefined
): string {
  return `Rp ${formatNumber(
    value
  )}`;
}

/* ======================================================
   VARIANT VALIDATION
====================================================== */

export function isVariantComplete(
  variant: ProductVariant
): boolean {
  return Boolean(
    variant.name?.trim() &&
      variant.base_unit_id &&
      variant.cost_price !== "" &&
      variant.cost_price !==
        undefined &&
      variant.cost_price !==
        null &&
      variant.price !== "" &&
      variant.price !==
        undefined &&
      variant.price !==
        null
  );
}

export function getIncompleteVariants(
  variants: ProductVariant[]
): ProductVariant[] {
  return variants.filter(
    (variant) =>
      !isVariantComplete(
        variant
      )
  );
}

/* ======================================================
   STATISTICS
====================================================== */

export function getVariantStats(
  variants: ProductVariant[]
): ProductVariantStats {
  const totalVariant =
    variants.length;

  const totalStock =
    variants.reduce(
      (sum, variant) =>
        sum +
        toNumber(
          variant.stock
        ),
      0
    );

  const prices =
    variants
      .map((variant) =>
        toNumber(
          variant.price
        )
      )
      .filter(
        (price) =>
          price > 0
      );

  const minPrice =
    prices.length
      ? Math.min(...prices)
      : 0;

  const maxPrice =
    prices.length
      ? Math.max(...prices)
      : 0;

  const incompleteCount =
    variants.filter(
      (variant) =>
        !isVariantComplete(
          variant
        )
    ).length;

  const completeCount =
    totalVariant -
    incompleteCount;

  const completion =
    totalVariant
      ? Math.round(
          (completeCount /
            totalVariant) *
            100
        )
      : 0;

  const multiUnitCount =
    variants.filter(
      (variant) =>
        Boolean(
          variant.useConversion
        )
    ).length;

  return {
    totalVariant,
    totalStock,
    minPrice,
    maxPrice,
    completeCount,
    incompleteCount,
    completion,
    multiUnitCount,
  };
}

/* ======================================================
   API PAYLOAD
====================================================== */

export function buildVariantsPayload(
  variants: ProductVariant[]
) {
  return {
    variants: variants.map(
      (variant) => {
        const baseUnit =
          createBaseUnit(
            variant.base_unit_id
          );

        const conversionUnits =
          (variant.units || []).filter(
            (unit) =>
              unit.unit_id &&
              unit.unit_id !==
                variant.base_unit_id
          );

        const units =
          variant.useConversion &&
          baseUnit
            ? [
                baseUnit,
                ...conversionUnits.map(
                  (unit) => ({
                    ...unit,
                    conversion:
                      toNumber(
                        unit.conversion
                      ),
                    cost_price:
                      toNumber(
                        unit.cost_price
                      ),
                    price:
                      toNumber(
                        unit.price
                      ),
                  })
                ),
              ]
            : [];

        return {
          id: variant.id,
          name: variant.name,
          sku: variant.sku,
          barcode: variant.barcode,
          warehouse_id: variant.warehouse_id,
          showcase_id: variant.showcase_id,            
          base_unit_id: variant.base_unit_id,
          cost_price: toNumber(variant.cost_price),
          price: toNumber(variant.price),
          discount_price: variant.discount_price === "" ? null : toNumber(variant.discount_price),
          discount_start_at: toIsoDate(variant.discount_start_at),
          discount_end_at: toIsoDate(variant.discount_end_at, true),
          stock: toNumber(variant.stock),
          min_stock: toNumber(variant.min_stock),
          attributes: variant.attributes, useConversion: Boolean(variant.useConversion),
          units,
        };
      }
    ),
  };
}

/* ======================================================
   PRODUCT HELPERS
====================================================== */

export function getProductName(
  product:
    | Product
    | null
    | undefined
): string {
  return (
    product?.name?.trim() ||
    "Produk"
  );
}

export function getProductSku(
  product:
    | Product
    | null
    | undefined
): string {
  return (
    product?.sku?.trim() ||
    "-"
  );
}

export function getProductBrand(
  product:
    | Product
    | null
    | undefined
): string {
  return (
    product?.brand_name?.trim() ||
    "-"
  );
}

export function getProductSupplier(
  product:
    | Product
    | null
    | undefined
): string {
  return (
    product?.supplier_name?.trim() ||
    "-"
  );
}

export function getProductPriceMode(
  product:
    | Product
    | null
    | undefined
): string | undefined {
  return product?.price_mode;
}

export function isProductActive(
  product:
    | Product
    | null
    | undefined
): boolean {
  return Boolean(
    product?.is_active
  );
}

export function normalizeProductVariantsResponse(
  response:
    | { data?: Product }
    | null
    | undefined
): Product {
  const product =
    response?.data;

  if (!product) {
    return {
      variants: [],
    };
  }

  return {
    ...product,

  variants:
    normalizeVariants(
      product.variants,
      product.base_unit_id
        ? String(product.base_unit_id)
        : undefined
    ),
  };
}

