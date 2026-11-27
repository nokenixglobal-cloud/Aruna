//======================================================
// apps\web\shared\unit-features\penjualan\mappers\product.mapper.ts
//======================================================

import type {
  ApiProduct,
  ApiProductVariant,
  Product,
  ProductUnit,
  ProductStock,
} from "../types/product";

/* =====================================================
   PRODUCT UNIT
===================================================== */

function mapUnits(
  units?: ProductUnit[],
): ProductUnit[] {
  if (!Array.isArray(units)) {
    return [];
  }

  return units.map((unit) => ({
    unit_id: String(unit.unit_id),
    name: String(unit.name),
    price: Number(unit.price || 0),
    is_base: Boolean(unit.is_base),
  }));
}

/* =====================================================
   STOCK
===================================================== */

function mapStocks(
  stocks?: ProductStock[],
): ProductStock[] {
  if (!Array.isArray(stocks)) {
    return [];
  }

  return stocks.map((stock) => ({
    warehouse_id: String(stock.warehouse_id),
    warehouse_name:
      stock.warehouse_name ?? undefined,
    qty: Number(stock.qty || 0),
  }));
}

/* =====================================================
   PRIMARY WAREHOUSE
===================================================== */

function resolveWarehouseId(
  stocks?: ProductStock[],
  fallback?: string | null,
): string | null {
  if (Array.isArray(stocks) && stocks.length > 0) {
    return stocks[0]?.warehouse_id
      ? String(stocks[0].warehouse_id)
      : null;
  }

  return fallback
    ? String(fallback)
    : null;
}

function resolveWarehouseName(
  stocks?: ProductStock[],
  fallback?: string,
): string | undefined {
  if (Array.isArray(stocks) && stocks.length > 0) {
    return (
      stocks[0]?.warehouse_name ??
      fallback
    );
  }

  return fallback;
}

/* =====================================================
   IMAGE
===================================================== */

function resolveImage(
  product: ApiProduct,
  apiBase: string,
): string | undefined {
  const image =
    product.image_url ||
    (product.gallery?.length
      ? product.gallery[0]
      : undefined);

  if (!image) {
    return undefined;
  }

  if (image.startsWith("http")) {
    return image;
  }

  return `${apiBase}${
    image.startsWith("/")
      ? ""
      : "/"
  }${image}`;
}

/* =====================================================
   BASE UNIT
===================================================== */

function resolveBaseUnit(
  product: ApiProduct,
): string {
  return (
    product.base_unit?.id ||
    product.units?.find(
      (unit) => unit.is_base,
    )?.unit_id ||
    ""
  );
}

/* =====================================================
   NORMAL PRODUCT
===================================================== */

function mapProduct(
  product: ApiProduct,
  apiBase: string,
): Product {
  const stocks = mapStocks(
    product.stocks ||
      product.inventory_stocks,
  );

  const warehouseId =
    resolveWarehouseId(
      stocks,
      product.warehouse_id ??
        product.warehouse?.id,
    );

  const warehouseName =
    resolveWarehouseName(
      stocks,
      product.warehouse_name ??
        product.warehouse?.name,
    );

  return {
    id: product.id,

    product_id: product.id,

    variant_id: null,

    name: product.name,

    price: Number(
      product.price || 0,
    ),

    qty: 0,

    unit: resolveBaseUnit(
      product,
    ),

    units: mapUnits(
      product.units,
    ),

    stock: Number(
      product.stock || 0,
    ),

    warehouse_id:
      warehouseId,

    warehouse:
      warehouseName,

    stocks,

    image_url:
      resolveImage(
        product,
        apiBase,
      ),
  };
}

/* =====================================================
   PRODUCT VARIANT
===================================================== */

function mapVariant(
  product: ApiProduct,
  variant: ApiProductVariant,
  apiBase: string,
): Product {
  const stocks = mapStocks(
    variant.stocks,
  );

  const warehouseId =
    resolveWarehouseId(stocks);

  const warehouseName =
    resolveWarehouseName(stocks);

  return {
    id: variant.id,

    product_id: product.id,

    variant_id: variant.id,

    name:
      variant.name ||
      product.name,

    price: Number(
      variant.price || 0,
    ),

    qty: 0,

    unit: resolveBaseUnit(
      product,
    ),

    units:
      variant.units?.length
        ? mapUnits(
            variant.units,
          )
        : mapUnits(
            product.units,
          ),

    stock: Number(
      variant.stock || 0,
    ),

    warehouse_id:
      warehouseId,

    warehouse:
      warehouseName,

    stocks,

    image_url:
      resolveImage(
        product,
        apiBase,
      ),
  };
}

/* =====================================================
   PRODUCT LIST
===================================================== */

export function mapProducts(
  products: ApiProduct[],
  apiBase: string,
): Product[] {
  return products.flatMap(
    (product) => {
      const isVariant =
        product.price_mode ===
        "VARIANT";

      if (
        isVariant &&
        product.variants?.length
      ) {
        return product.variants
          .map((variant) =>
            mapVariant(
              product,
              variant,
              apiBase,
            ),
          )
          .filter(
            (item) =>
              item.price > 0,
          );
      }

      return [
        mapProduct(
          product,
          apiBase,
        ),
      ].filter(
        (item) =>
          item.price > 0,
      );
    },
  );
}

