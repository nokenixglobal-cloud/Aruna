//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-master\utils\assembledProductsMaster.utils.ts
//===============================================================================

import type {
  AssembledProduct,
  AssembledProductFilters,
  AssembledProductSummary,
} from "../types/assembledProductsMaster.types";

/* ============================================================
   FILTER
============================================================ */

export function filterAssembledProducts(
  items: AssembledProduct[],
  filters: AssembledProductFilters,
): AssembledProduct[] {
  const normalizedSearch =
    filters.search
      .trim()
      .toLowerCase();

  return items.filter((product) => {
    const isIncomplete =
      product.component_count === 0;

    if (
      normalizedSearch &&
      !product.name
        .toLowerCase()
        .includes(normalizedSearch)
    ) {
      return false;
    }

    if (
      filters.onlyIncomplete &&
      !isIncomplete
    ) {
      return false;
    }

    if (
      filters.status === "aktif" &&
      (
        product.is_active === false ||
        product.is_published === true
      )
    ) {
      return false;
    }

    if (
      filters.status === "nonaktif" &&
      product.is_active !== false
    ) {
      return false;
    }

    if (
      filters.status === "draft" &&
      !isIncomplete
    ) {
      return false;
    }

    return true;
  });
}

/* ============================================================
   SUMMARY
============================================================ */

export function getAssembledProductSummary(
  items: AssembledProduct[],
): AssembledProductSummary {
  return {
    total: items.length,

    active: items.filter(
      (item) =>
        item.is_active !== false &&
        item.is_published !== true,
    ).length,

    inactive: items.filter(
      (item) =>
        item.is_active === false,
    ).length,

    draft: items.filter(
      (item) =>
        item.component_count === 0,
    ).length,

    totalComponents:
      items.reduce(
        (total, item) =>
          total +
          item.component_count,
        0,
      ),
  };
}

/* ============================================================
   FILTER STATE
============================================================ */

export function hasAssembledProductFilters(
  filters: AssembledProductFilters,
): boolean {
  return (
    Boolean(filters.search.trim()) ||
    Boolean(filters.status) ||
    filters.onlyIncomplete
  );
}

/* ============================================================
   STATUS
============================================================ */

export type AssembledProductCardStatus =
  | "warning"
  | "nonaktif"
  | "aktif"
  | "published";

/* ============================================================
   CARD STATUS
============================================================ */

export function getAssembledProductCardStatus(
  product: AssembledProduct,
): AssembledProductCardStatus {
  /*
   * Belum memiliki komponen = Draft
   */
  if (product.component_count === 0) {
    return "warning";
  }

  /*
   * Produk nonaktif
   */
  if (product.is_active === false) {
    return "nonaktif";
  }

  /*
   * Produk aktif dan sudah dipublish = Public
   */
  if (product.is_published === true) {
    return "published";
  }

  /*
   * Produk aktif tetapi belum dipublish
   */
  return "aktif";
}

/* ============================================================
   STATUS LABEL
============================================================ */

export function getAssembledProductStatusLabel(
  product: AssembledProduct,
): string {
  if (product.component_count === 0) {
    return "Draft";
  }

  if (product.is_active === false) {
    return "Nonaktif";
  }

  if (product.is_published === true) {
    return "Public";
  }

  return "Aktif";
}

/* ============================================================
   STATUS TONE
============================================================ */

export function getAssembledProductStatusTone(
  product: AssembledProduct,
): "warning" | "danger" | "success" {
  if (product.component_count === 0) {
    return "warning";
  }

  if (product.is_active === false) {
    return "danger";
  }

  return "success";
}

/* ============================================================
   PRICE
============================================================ */

export function formatAssembledProductCost(
  value?: number | null,
): string {
  if (
    value === null ||
    value === undefined
  ) {
    return "Biaya belum tersedia";
  }

  return `Rp ${value.toLocaleString(
    "id-ID",
  )}`;
}