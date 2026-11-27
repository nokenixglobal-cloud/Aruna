//==================================================
// apps\web\shared\unit-features\products\products-master\utils\product.utils.ts
//==================================================

import type {
  ProductItem,
  ProductStock,
} from "../types/product.types";

/* ============================================================
   PRODUCT STATUS
============================================================ */

export type ProductCardStatus =
  | "draft"
  | "nonaktif"
  | "aktif"
  | "public";

export function isProductDraft(
  product: ProductItem,
): boolean {
  if (product.price_mode === "VARIANT") {
    return (
      !product.variants ||
      product.variants.length === 0
    );
  }

  return !product.price;
}

export function getProductCardStatus(
  product: ProductItem,
): ProductCardStatus {
  /*
   * Produk belum lengkap = Draft
   */
  if (isProductDraft(product)) {
    return "draft";
  }

  /*
   * Produk tidak aktif
   */
  if (product.is_active === false) {
    return "nonaktif";
  }

  /*
   * Produk aktif dan sudah dipublish = Public
   */
  if (product.is_published === true) {
    return "public";
  }

  /*
   * Produk aktif tetapi belum dipublish
   */
  return "aktif";
}

export function getProductStatusLabel(
  product: ProductItem,
): string {
  const status =
    getProductCardStatus(product);

  switch (status) {
    case "draft":
      return "Draft";

    case "nonaktif":
      return "Nonaktif";

    case "public":
      return "Public";

    case "aktif":
    default:
      return "Aktif";
  }
}

export function getProductStatusTone(
  product: ProductItem,
): "warning" | "danger" | "success" {
  const status =
    getProductCardStatus(product);

  if (status === "draft") {
    return "warning";
  }

  if (status === "nonaktif") {
    return "danger";
  }

  return "success";
}

/* ============================================================
   STOCK
============================================================ */

export function getProductStock(
  product: ProductItem,
): number {
  if (product.price_mode === "VARIANT") {
    return (
      product.variants?.reduce(
        (sum, variant) =>
          sum +
          Number(variant.stock || 0),
        0,
      ) || 0
    );
  }

  return Number(product.stock || 0);
}

/* ============================================================
   WAREHOUSE STOCK
============================================================ */

export function getWarehouseMap(
  product: ProductItem,
): Record<string, number> {
  const warehouseMap: Record<
    string,
    number
  > = {};

  const addStock = (
    stock: ProductStock,
  ) => {
    if (!stock?.warehouse_name) {
      return;
    }

    warehouseMap[stock.warehouse_name] =
      (warehouseMap[
        stock.warehouse_name
      ] || 0) +
      Number(stock.qty || 0);
  };

  if (product.price_mode === "VARIANT") {
    product.variants?.forEach(
      (variant) => {
        variant.stocks?.forEach(
          addStock,
        );
      },
    );
  } else {
    product.stocks?.forEach(addStock);
  }

  return warehouseMap;
}

/* ============================================================
   PRODUCT PRICE
============================================================ */

export function getProductPriceLabel(
  product: ProductItem,
): string {
  if (product.price_mode === "VARIANT") {
    const prices =
      product.variants
        ?.flatMap((variant) => {
          const unitPrices =
            variant.units
              ?.map((unit) =>
                Number(
                  unit.price || 0,
                ),
              )
              .filter(
                (price) =>
                  price > 0,
              ) || [];

          if (unitPrices.length) {
            return unitPrices;
          }

          return Number(
            variant.price || 0,
          );
        })
        .filter(
          (price) => price > 0,
        ) || [];

    if (!prices.length) {
      return "Harga belum diatur";
    }

    const min = Math.min(
      ...prices,
    );

    const max = Math.max(
      ...prices,
    );

    return min === max
      ? formatRupiah(min)
      : `${formatRupiah(min)} – ${formatRupiah(max)}`;
  }

  if (product.price) {
    return formatRupiah(
      Number(product.price),
    );
  }

  return "Harga belum diatur";
}

/* ============================================================
   CURRENCY
============================================================ */

export function formatRupiah(
  value: number,
): string {
  return new Intl.NumberFormat(
    "id-ID",
    {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    },
  ).format(value);
}