//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-detail\utils\assembledProductDetail.utils.ts
//===============================================================================

import type {
  AssembledProductComponent,
  AssembledProductCosting,
  AssembledProductDetail,
  AssembledProductMedia,
  CostType,
} from "../types/assembledProductDetail.types";

/* ============================================================
   FORMAT
============================================================ */

export function formatCurrency(
  value?: number | null,
): string {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value))
  ) {
    return "Belum tersedia";
  }

  return `Rp ${Number(value).toLocaleString(
    "id-ID",
    {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    },
  )}`;
}

export function formatNumber(
  value?: number | null,
): string {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value))
  ) {
    return "0";
  }

  return Number(value).toLocaleString(
    "id-ID",
    {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    },
  );
}

export function formatDate(
  value?: string | null,
): string {
  if (!value) {
    return "Belum tersedia";
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return value;
  }

  return date.toLocaleDateString(
    "id-ID",
    {
      day: "2-digit",
      month: "long",
      year: "numeric",
    },
  );
}

/* ============================================================
   PRODUCTION TYPE
============================================================ */

export function getProductionTypeLabel(
  value?: string | null,
): string {
  switch (value) {
    case "custom":
      return "Custom / Pesanan";

    case "semi_custom":
      return "Semi Custom";

    case "mass_production":
      return "Produksi Massal";

    default:
      return value || "Belum tersedia";
  }
}

/* ============================================================
   STATUS
============================================================ */

export type AssembledProductDetailStatus =
  | "warning"
  | "danger"
  | "success";

export function getAssembledProductStatus(
  product: AssembledProductDetail,
): AssembledProductDetailStatus {
  if (
    product.component_count ===
    0
  ) {
    return "warning";
  }

  if (
    product.is_active === false
  ) {
    return "danger";
  }

  return "success";
}

export function getAssembledProductStatusLabel(
  product: AssembledProductDetail,
): string {
  if (
    product.component_count ===
    0
  ) {
    return "Belum memiliki komponen";
  }

  if (
    product.is_active === false
  ) {
    return "Produk nonaktif";
  }

  return "Siap dirakit";
}

/* ============================================================
   COST TYPE
============================================================ */

export function getCostTypeLabel(
  type?: CostType | null,
): string {
  return type === "percent"
    ? "Persen"
    : "Rupiah";
}

/* ============================================================
   COST CALCULATION
============================================================ */

export function calculateCost(
  base: number,
  value?: number | null,
  type?: CostType | null,
): number {
  const numericValue =
    Number(value || 0);

  if (
    !Number.isFinite(
      numericValue,
    )
  ) {
    return 0;
  }

  return type === "percent"
    ? (Number(base || 0) *
        numericValue) /
        100
    : numericValue;
}

export function calculateComponentTotal(
  component: AssembledProductComponent,
): number {
  if (
    Number.isFinite(
      Number(
        component.total_cost,
      ),
    )
  ) {
    return Number(
      component.total_cost,
    );
  }

  return (
    Number(
      component.quantity || 0,
    ) *
    Number(
      component.cost_per_unit ||
        0,
    )
  );
}

/* ============================================================
   COMPONENT SUMMARY
============================================================ */

export function calculateComponentsSubtotal(
  components?: AssembledProductComponent[] | null,
): number {
  if (
    !Array.isArray(
      components,
    )
  ) {
    return 0;
  }

  return components.reduce(
    (total, component) =>
      total +
      calculateComponentTotal(
        component,
      ),
    0,
  );
}

/* ============================================================
   COSTING SUMMARY
============================================================ */

export function getCostingMaterialCost(
  product: AssembledProductDetail,
): number {
  return calculateComponentsSubtotal(
    product.components,
  );
}

export function getCostingOverheadCost(
  product: AssembledProductDetail,
): number {
  const costing =
    product.costing;

  if (!costing) {
    return 0;
  }

  return calculateCost(
    getCostingMaterialCost(
      product,
    ),
    costing.overhead_value,
    costing.overhead_type,
  );
}

export function getCostingLaborCost(
  product: AssembledProductDetail,
): number {
  const costing =
    product.costing;

  if (!costing) {
    return 0;
  }

  return calculateCost(
    getCostingMaterialCost(
      product,
    ),
    costing.labor_value,
    costing.labor_type,
  );
}

export function getCostingProfitCost(
  product: AssembledProductDetail,
): number {
  const costing =
    product.costing;

  if (!costing) {
    return 0;
  }

  return calculateCost(
    getCostingMaterialCost(
      product,
    ),
    costing.profit_value,
    costing.profit_type,
  );
}

export function getEstimatedPrice(
  product: AssembledProductDetail,
): number {
  if (
    product.costing &&
    Number.isFinite(
      Number(
        product.costing
          .estimated_price,
      ),
    )
  ) {
    return Number(
      product.costing
        .estimated_price,
    );
  }

  if (
    product.cost_estimate !==
      null &&
    product.cost_estimate !==
      undefined
  ) {
    return Number(
      product.cost_estimate,
    );
  }

  return (
    getCostingMaterialCost(
      product,
    ) +
    getCostingOverheadCost(
      product,
    ) +
    getCostingLaborCost(
      product,
    ) +
    getCostingProfitCost(
      product,
    )
  );
}

/* ============================================================
   MEDIA
============================================================ */

export function getProductMedia(
  product: AssembledProductDetail,
): AssembledProductMedia[] {
  if (
    Array.isArray(
      product.gallery,
    ) &&
    product.gallery.length > 0
  ) {
    return product.gallery;
  }

  if (
    product.image_url
  ) {
    return [
      {
        url:
          product.image_url,
        type: "image",
      },
    ];
  }

  return [];
}

/* ============================================================
   COMPONENT NAME
============================================================ */

export function getComponentDisplayName(
  component: AssembledProductComponent,
): string {
  if (
    component.product_name &&
    component.variant_name
  ) {
    return `${component.product_name} - ${component.variant_name}`;
  }

  return (
    component.variant_name ||
    component.product_name ||
    "Material"
  );
}