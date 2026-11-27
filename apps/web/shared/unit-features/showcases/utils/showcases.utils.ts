//=======================================================================
// apps\web\shared\unit-features\showcase\utils\showcases.utils.ts
//=======================================================================

import type {
  Showcase,
  ShowcaseWarehouseOption,
} from "../types/Showcases.types";

// =====================================================
// FORMAT NUMBER
// =====================================================

export const formatNumberInput = (
  value: string,
): string => {
  const cleaned = value.replace(
    /[^\d]/g,
    "",
  );

  if (!cleaned) {
    return "";
  }

  return Number(cleaned).toLocaleString(
    "id-ID",
  );
};

// =====================================================
// NORMALIZE ITEMS
// =====================================================

export const normalizeItems = (
  result: unknown,
): unknown[] => {
  if (Array.isArray(result)) {
    return result;
  }

  if (
    result &&
    typeof result === "object"
  ) {
    const value =
      result as {
        data?: unknown;
        items?: unknown;
      };

    if (Array.isArray(value.data)) {
      return value.data;
    }

    if (Array.isArray(value.items)) {
      return value.items;
    }
  }

  return [];
};

// =====================================================
// MAP ITEMS
// =====================================================

export const mapItems = (
  items: unknown[],
): Showcase[] => {
  return items.map((item) => {
    const value =
      item as Record<
        string,
        unknown
      >;

    return {
      id: String(
        value.id ?? "",
      ),

      tenant_id:
        value.tenant_id
          ? String(value.tenant_id)
          : null,

      unit_uuid:
        value.unit_uuid
          ? String(value.unit_uuid)
          : null,

      warehouse_id: String(
        value.warehouse_id ?? "",
      ),

      nama: String(
        value.name ??
          value.nama ??
          "",
      ),

      description:
        value.description
          ? String(value.description)
          : "",

      sort_order:
        Number(
          value.sort_order ?? 0,
        ),

      is_active:
        value.is_active !== false,
    };
  });
};

// =====================================================
// NORMALIZE WAREHOUSES
// =====================================================

export const normalizeWarehouses = (
  result: unknown,
): ShowcaseWarehouseOption[] => {
  const items =
    normalizeItems(result);

  return items
    .map((item) => {
      const value =
        item as Record<
          string,
          unknown
        >;

      const id =
        value.id ??
        value.value;

      const name =
        value.name ??
        value.nama ??
        value.label;

      if (!id || !name) {
        return null;
      }

      return {
        value: String(id),
        label: String(name),
      };
    })
    .filter(
      (
        item,
      ): item is ShowcaseWarehouseOption =>
        item !== null,
    );
};

// =====================================================
// WAREHOUSE LABEL
// =====================================================

export const getWarehouseLabel = (
  warehouseId: string | null | undefined,
  warehouses: ShowcaseWarehouseOption[],
): string => {
  if (!warehouseId) {
    return "-";
  }

  return (
    warehouses.find(
      (item) =>
        item.value ===
        warehouseId,
    )?.label || "-"
  );
};