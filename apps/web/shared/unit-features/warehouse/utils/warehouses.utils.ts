//==================================================================

// apps\web\shared\unit-features\warehouse\utils\warehouses.utils.ts

//==================================================================

import type {
  Warehouse,
  WarehouseUnitsOption,
} from "../types/Warehouses.types";

/**
 * Format angka input menggunakan grup ribuan.
 */
export const formatNumberInput = (
  value: string | number | null | undefined,
): string => {
  if (
    value === null ||
    value === undefined
  ) {
    return "";
  }

  const input = String(value);

  const cleaned = input.replace(
    /[^\d,]/g,
    "",
  );

  const commaIndex =
    cleaned.indexOf(",");

  const integerRaw =
    commaIndex >= 0
      ? cleaned.slice(
          0,
          commaIndex,
        )
      : cleaned;

  const decimalRaw =
    commaIndex >= 0
      ? cleaned.slice(
          commaIndex + 1,
        )
      : "";

  const normalizedInteger =
    integerRaw.replace(
      /^0+(?=\d)/,
      "",
    );

  const groupedInteger =
    normalizedInteger.replace(
      /\B(?=(\d{3})+(?!\d))/g,
      ".",
    );

  if (commaIndex >= 0) {
    return `${groupedInteger || "0"},${decimalRaw.slice(
      0,
      2,
    )}`;
  }

  return groupedInteger;
};

/**
 * Mengubah angka dengan format Indonesia
 * menjadi format decimal untuk API.
 */
export const parseNumberInput = (
  value: string | number | null | undefined,
): string => {
  if (
    value === null ||
    value === undefined
  ) {
    return "";
  }

  return String(value)
    .trim()
    .replace(/\./g, "")
    .replace(",", ".");
};

/**
 * Normalize warehouse response.
 *
 * Mendukung data TENANT maupun UNIT.
 */
export const normalizeItems = (
  result: unknown,
): Warehouse[] => {
  const items =
    Array.isArray(result)
      ? result
      : result &&
          typeof result === "object" &&
          "data" in result &&
          Array.isArray(
            (
              result as {
                data?: unknown;
              }
            ).data,
          )
        ? (
            result as {
              data: unknown[];
            }
          ).data
        : [];

  return items.map((item) => {
    const warehouse =
      item &&
      typeof item === "object"
        ? (item as Record<
            string,
            unknown
          >)
        : {};

    return {
      id: String(
        warehouse.id ?? "",
      ),

      tenant_id:
        warehouse.tenant_id !==
          undefined &&
        warehouse.tenant_id !== null &&
        warehouse.tenant_id !== ""
          ? String(
              warehouse.tenant_id,
            )
          : null,

      unit_uuid:
        warehouse.unit_uuid !==
          undefined &&
        warehouse.unit_uuid !== null &&
        warehouse.unit_uuid !== ""
          ? String(
              warehouse.unit_uuid,
            )
          : null,

      nama: String(
        warehouse.name ?? "",
      ),

      kode: String(
        warehouse.code ?? "",
      ),

      description:
        warehouse.description !==
          undefined &&
        warehouse.description !== null
          ? String(
              warehouse.description,
            )
          : "",

      kapasitas:
        warehouse.capacity !==
          undefined &&
        warehouse.capacity !== null
          ? String(
              warehouse.capacity,
            )
          : "",

      suhu:
        warehouse.temperature !==
          undefined &&
        warehouse.temperature !== null
          ? String(
              warehouse.temperature,
            )
          : "",

      product_unit_id:
        warehouse.product_unit_id !==
          undefined &&
        warehouse.product_unit_id !==
          null &&
        warehouse.product_unit_id !== ""
          ? String(
              warehouse.product_unit_id,
            )
          : "",

      alamat: String(
        warehouse.address ?? "",
      ),

      is_active:
        typeof warehouse.is_active ===
        "boolean"
          ? warehouse.is_active
          : true,
    };
  });
};

/**
 * Normalize warehouse items.
 */
export const mapItems = (
  items: Warehouse[],
): Warehouse[] => {
  return items.map((item) => ({
    ...item,

    id: String(
      item.id ?? "",
    ),

    tenant_id:
      item.tenant_id ?? null,

    unit_uuid:
      item.unit_uuid ?? null,

    nama:
      item.nama ?? "",

    kode:
      item.kode ?? "",

    description:
      item.description ?? "",

    kapasitas:
      item.kapasitas ?? "",

    suhu:
      item.suhu ?? "",

    product_unit_id:
      item.product_unit_id ?? "",

    alamat:
      item.alamat ?? "",

    is_active:
      item.is_active ?? true,
  }));
};

/**
 * Normalize product unit configuration.
 *
 * Data dapat berasal dari konfigurasi TENANT
 * maupun konfigurasi UNIT.
 *
 * value menggunakan ID dari
 * inventory.product_units_configuration.id
 * karena ID tersebut yang disimpan pada
 * inventory.inventory_warehouses.product_unit_id.
 */
export const normalizeProductUnits = (
  result: unknown,
): WarehouseUnitsOption[] => {
  const items =
    Array.isArray(result)
      ? result
      : result &&
          typeof result === "object" &&
          "data" in result &&
          Array.isArray(
            (
              result as {
                data?: unknown;
              }
            ).data,
          )
        ? (
            result as {
              data: unknown[];
            }
          ).data
        : [];

  return items.map((item) => {
    const unit =
      item &&
      typeof item === "object"
        ? (item as Record<
            string,
            unknown
          >)
        : {};

    return {
      value: String(
        unit.id ?? "",
      ),

      label: String(
        unit.symbol ??
          unit.name ??
          "-",
      ),
    };
  });
};

/**
 * Format kapasitas warehouse.
 */
export const formatCapacity = (
  value?: string | number | null,
): string => {
  return Number(
    value || 0,
  ).toLocaleString(
    "id-ID",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  );
};

/**
 * Ambil label satuan berdasarkan product_unit_id.
 */
export const getUnitLabel = (
  productUnitId:
    | string
    | null
    | undefined,
  productUnits:
    | WarehouseUnitsOption[],
): string => {
  if (!productUnitId) {
    return "-";
  }

  return (
    productUnits.find(
      (unit) =>
        unit.value ===
        String(productUnitId),
    )?.label || "-"
  );
};

