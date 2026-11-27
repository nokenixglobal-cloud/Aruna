//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-edit\utils\assembledProductEdit.utils.ts
//===============================================================================

import type {
  AssembledProductEditFormState,
  AssembledProductEditMedia,
  AssembledProductEditCostType,
} from "../types/assembledProductEdit.types";

import type {
  AssembledProductMaterialRow,
} from "../../form/AssembledProductMaterialForm";

/* ============================================================
   NUMBER
============================================================ */

export function toNumber(
  value: unknown,
  fallback = 0,
): number {
  const parsed = Number(value);

  return Number.isFinite(parsed)
    ? parsed
    : fallback;
}

/* ============================================================
   CURRENCY
============================================================ */

export function formatCurrency(
  value: number | null | undefined,
): string {
  return new Intl.NumberFormat(
    "id-ID",
    {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    },
  ).format(toNumber(value));
}

/* ============================================================
   NUMBER FORMAT
============================================================ */

export function formatNumber(
  value: number | null | undefined,
): string {
  return new Intl.NumberFormat(
    "id-ID",
  ).format(toNumber(value));
}

/* ============================================================
   DATE
============================================================ */

export function formatDate(
  value: string | null | undefined,
): string {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat(
    "id-ID",
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  ).format(date);
}

/* ============================================================
   COST
============================================================ */

export function calculateCost(
  base: number,
  value: number,
  type: AssembledProductEditCostType,
): number {
  const safeBase = toNumber(base);
  const safeValue = toNumber(value);

  if (type === "percent") {
    return (
      safeBase *
      safeValue /
      100
    );
  }

  return safeValue;
}

/* ============================================================
   MATERIAL TOTAL
============================================================ */

export function calculateMaterialItemTotal(
  item: AssembledProductMaterialRow,
): number {
  const coefficient = toNumber(
    item.coefficient,
  );

  const unitPrice = toNumber(
    item.unit_price,
  );

  return coefficient * unitPrice;
}

/* ============================================================
   MATERIAL SUBTOTAL
============================================================ */

export function calculateMaterialSubtotal(
  materials: AssembledProductMaterialRow[],
): number {
  return materials.reduce(
    (total, item) =>
      total +
      calculateMaterialItemTotal(item),
    0,
  );
}

/* ============================================================
   VALID MATERIAL COUNT
============================================================ */

export function getValidMaterialCount(
  materials: AssembledProductMaterialRow[],
): number {
  return materials.filter(
    (item) =>
      Boolean(
        item.product_id ||
        item.variant_id,
      ) &&
      toNumber(
        item.coefficient,
      ) > 0 &&
      toNumber(
        item.unit_price,
      ) >= 0,
  ).length;
}

/* ============================================================
   OVERHEAD
============================================================ */

export function calculateOverheadCost(
  materialSubtotal: number,
  value: number,
  type: AssembledProductEditCostType,
): number {
  return calculateCost(
    materialSubtotal,
    value,
    type,
  );
}

/* ============================================================
   LABOR
============================================================ */

export function calculateLaborCost(
  materialSubtotal: number,
  value: number,
  type: AssembledProductEditCostType,
): number {
  return calculateCost(
    materialSubtotal,
    value,
    type,
  );
}

/* ============================================================
   PROFIT
============================================================ */

export function calculateProfitCost(
  baseCost: number,
  value: number,
  type: AssembledProductEditCostType,
): number {
  return calculateCost(
    baseCost,
    value,
    type,
  );
}

/* ============================================================
   TOTAL COST
============================================================ */

export function calculateTotalCost(
  materialSubtotal: number,
  overheadValue: number,
  overheadType: AssembledProductEditCostType,
  laborValue: number,
  laborType: AssembledProductEditCostType,
): number {
  const overheadCost =
    calculateOverheadCost(
      materialSubtotal,
      overheadValue,
      overheadType,
    );

  const laborCost =
    calculateLaborCost(
      materialSubtotal,
      laborValue,
      laborType,
    );

  return (
    materialSubtotal +
    overheadCost +
    laborCost
  );
}

/* ============================================================
   TOTAL PRICE
============================================================ */

export function calculateTotalPrice(
  materialSubtotal: number,
  overheadValue: number,
  overheadType: AssembledProductEditCostType,
  laborValue: number,
  laborType: AssembledProductEditCostType,
  profitValue: number,
  profitType: AssembledProductEditCostType,
): number {
  const totalCost =
    calculateTotalCost(
      materialSubtotal,
      overheadValue,
      overheadType,
      laborValue,
      laborType,
    );

  const profitCost =
    calculateProfitCost(
      totalCost,
      profitValue,
      profitType,
    );

  return totalCost + profitCost;
}

/* ============================================================
   MEDIA
============================================================ */

export function normalizeMedia(
  media: unknown,
): AssembledProductEditMedia[] {
  if (!Array.isArray(media)) {
    return [];
  }

  const API =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000/api";

  const API_ORIGIN = API.replace(/\/api\/?$/, "");

  const resolveMediaUrl = (
    value: string,
  ) => {
    const url = value.trim();

    if (!url) {
      return "";
    }

    if (
      url.startsWith("http://") ||
      url.startsWith("https://") ||
      url.startsWith("blob:")
    ) {
      return url;
    }

    return `${API_ORIGIN}${
      url.startsWith("/") ? "" : "/"
    }${url}`;
  };

  return media
    .map(
      (
        item,
      ): AssembledProductEditMedia | null => {
        if (typeof item === "string") {
          const url = resolveMediaUrl(item);

          if (!url) {
            return null;
          }

          return {
            url,
            type: "image",
          };
        }

        if (
          !item ||
          typeof item !== "object"
        ) {
          return null;
        }

        const value =
          item as Record<string, unknown>;

        const rawUrl = String(
          value.url ??
            value.image_url ??
            value.file_url ??
            "",
        );

        const url =
          resolveMediaUrl(rawUrl);

        if (!url) {
          return null;
        }

        const rawType = String(
          value.type ??
            value.media_type ??
            value.mime_type ??
            "",
        ).toLowerCase();

        const type: "image" | "video" =
          rawType.includes("video")
            ? "video"
            : "image";

        return {
          id: value.id
            ? String(value.id)
            : undefined,
          url,
          type,
          name: value.name
            ? String(value.name)
            : null,
        };
      },
    )
    .filter(
      (
        item,
      ): item is AssembledProductEditMedia =>
        item !== null,
    );
}
/* ============================================================
   FORM VALIDATION
============================================================ */

export function validateEditForm(
  form: AssembledProductEditFormState,
): string[] {
  const errors: string[] = [];

  if (!form.name.trim()) {
    errors.push(
      "Nama produk wajib diisi.",
    );
  }

  if (!form.categoryId) {
    errors.push(
      "Kategori produk wajib dipilih.",
    );
  }

  if (!form.productTypeId) {
    errors.push(
      "Jenis produk wajib dipilih.",
    );
  }

  if (!form.baseUnit) {
    errors.push(
      "Satuan dasar wajib dipilih.",
    );
  }

  if (
    getValidMaterialCount(
      form.materials,
    ) === 0
  ) {
    errors.push(
      "Minimal satu material harus diisi.",
    );
  }

  return errors;
}

/* ============================================================
   ERROR MESSAGE
============================================================ */

export function getErrorMessage(
  error: unknown,
  fallback =
    "Terjadi kesalahan saat memperbarui produk rakitan.",
): string {
  if (
    error instanceof Error &&
    error.message
  ) {
    return error.message;
  }

  if (
    typeof error === "string" &&
    error.trim()
  ) {
    return error;
  }

  return fallback;
}