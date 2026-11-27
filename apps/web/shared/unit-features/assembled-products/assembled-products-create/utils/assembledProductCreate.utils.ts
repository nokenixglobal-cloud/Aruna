//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-create\utils\assembledProductCreate.utils.ts
//===============================================================================

import type {
  Category,
  CostType,
  MaterialRow,
  ProductType,
} from "../types/assembledProductCreate.types";

/* ============================================================
   FORMAT
============================================================ */

export function formatCurrency(value: number) {
  return `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
}

export function formatNumber(value: number) {
  return Number(value || 0).toLocaleString("id-ID");
}

/* ============================================================
   COST
============================================================ */

export function calcCost(
  base: number,
  value: number,
  type: CostType
) {
  return type === "percent"
    ? (base * Number(value || 0)) / 100
    : Number(value || 0);
}

/* ============================================================
   MATERIAL
============================================================ */

export function createMaterialRow(): MaterialRow {
  return {
    id: crypto.randomUUID(),
    stock_id: null,
    coefficient: 1,
    unit_name: "",
    unit_price: 0,
  };
}

export function calculateMaterialSubtotal(
  materials: MaterialRow[]
) {
  return materials.reduce(
    (sum, row) =>
      sum +
      Number(row.coefficient || 0) *
        Number(row.unit_price || 0),
    0
  );
}

export function getValidMaterialCount(
  materials: MaterialRow[]
) {
  return materials.filter(
    (row) =>
      row.stock_id &&
      Number(row.coefficient) > 0
  ).length;
}

/* ============================================================
   MASTER OPTIONS
============================================================ */

export function getCategories(
  categoriesMaster: Category[]
) {
  if (!Array.isArray(categoriesMaster)) {
    return [];
  }

  return categoriesMaster.map(
    (category) => ({
      value: category.id,
      label: category.name,
    })
  );
}

export function getProductTypes(
  typesMaster: ProductType[],
  categoryId: string
) {
  if (
    !Array.isArray(typesMaster) ||
    !categoryId
  ) {
    return [];
  }

  return typesMaster
    .filter(
      (type) =>
        String(
          type.product_category_configuration_id
        ) === String(categoryId)
    )
    .map((type) => ({
      value: type.id,
      label: type.name,
    }));
}

/* ============================================================
   VALIDATION
============================================================ */

export function validateCreateAssembledProduct({
  name,
  productTypeId,
}: {
  name: string;
  productTypeId: string;
}) {
  if (!name.trim()) {
    return "Nama produk rakitan wajib diisi.";
  }

  if (!productTypeId) {
    return "Jenis jasa / produk wajib dipilih.";
  }

  return null;
}
