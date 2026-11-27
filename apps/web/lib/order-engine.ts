//=============================
// apps\web\lib\order-engine.ts
//=============================

/* =========================================================
   ORDER ENGINE
   ---------------------------------------------------------
   Single source of truth untuk:
   - Panjang  : m, cm, mm
   - Luas     : m², cm², mm²
   - Volume   : m³, cm³, mm³
   - Quantity : pcs, unit
   - Custom   : custom value

   Prinsip:
   1. Semua perhitungan internal menggunakan unit dasar.
   2. Dimensi dikonversi ke meter terlebih dahulu.
   3. Luas dikonversi ke m².
   4. Volume dikonversi ke m³.
   5. Harga produk dianggap sebagai harga per unit
      sesuai calculationType produk.
   ========================================================= */

export type CalculationType =
  | "m"
  | "cm"
  | "mm"
  | "m1"
  | "cm1"
  | "mm1"
  | "m2"
  | "cm2"
  | "mm2"
  | "m3"
  | "cm3"
  | "mm3"
  | "pcs"
  | "unit"
  | "custom";

export type ProductSchema = {
  id: string;
  name: string;
  price: number;

  unit_name?: string;
  pricing_unit_name?: string;
  pricing_unit_symbol?: string;
  unit_symbol?: string;
  unitName?: string;
  unit?: string;

  calculationType?: CalculationType | string;
  calculation_type?: string;

  description?: string;

  [key: string]: any;
};

export type CalcValues = {
  width?: number;
  height?: number;
  depth?: number;
  qty?: number;
  customValue?: number;

  [key: string]: any;
};

export type CalcBreakdown = {
  type: string;

  width?: number;
  height?: number;
  depth?: number;
  qty?: number;

  widthMeter?: number;
  heightMeter?: number;
  depthMeter?: number;

  length?: number;
  lengthMeter?: number;

  area?: number;
  areaM2?: number;

  volume?: number;
  volumeM3?: number;

  customValue?: number;

  unitPrice: number;
  subtotal: number;
};

export type CalcResult = {
  unitValue: number;
  price: number;
  breakdown?: CalcBreakdown;
};

/* =========================================================
   UNIT TYPES
   ========================================================= */

export type LengthUnit =
  | "m"
  | "cm"
  | "mm";

export type AreaUnit =
  | "m2"
  | "cm2"
  | "mm2";

export type VolumeUnit =
  | "m3"
  | "cm3"
  | "mm3";

export type NormalizedCalculationType =
  | LengthUnit
  | AreaUnit
  | VolumeUnit
  | "pcs"
  | "unit"
  | "custom";

/* =========================================================
   NUMBER HELPERS
   ========================================================= */

function toNumber(
  value: unknown,
  fallback = 0,
): number {
  const n = Number(value);

  return Number.isFinite(n)
    ? n
    : fallback;
}

function positiveNumber(
  value: unknown,
): number {
  const n = toNumber(value);

  return n > 0 ? n : 0;
}

/* =========================================================
   STRING NORMALIZATION
   ========================================================= */

function normalizeText(
  value: unknown,
): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/¹/g, "1")
    .replace(/\s+/g, "")
    .replace(/,/g, ".");
}

/* =========================================================
   CALCULATION TYPE NORMALIZATION
   ========================================================= */

export function normalizeCalculationType(
  value: unknown,
): NormalizedCalculationType {
  const raw = normalizeText(value);

  switch (raw) {
    /* -------------------------
       LENGTH
       ------------------------- */

    case "m":
    case "meter":
    case "meters":
    case "metre":
    case "metres":
    case "meter1":
    case "m1":
      return "m";

    case "cm":
    case "centimeter":
    case "centimeters":
    case "centimetre":
    case "centimetres":
    case "cm1":
      return "cm";

    case "mm":
    case "millimeter":
    case "millimeters":
    case "millimetre":
    case "millimetres":
    case "mm1":
      return "mm";

    /* -------------------------
       AREA
       ------------------------- */

    case "m2":
    case "m²":
    case "m^2":
    case "sqm":
    case "sq.m":
    case "meter2":
    case "meterpersegi":
    case "meterkuadrat":
    case "metre2":
    case "metrepersegi":
    case "metrekuadrat":
      return "m2";

    case "cm2":
    case "cm²":
    case "cm^2":
    case "sqcm":
    case "cmpersegi":
    case "cmkuadrat":
    case "centimeter2":
    case "centimeterpersegi":
    case "centimeterkuadrat":
      return "cm2";

    case "mm2":
    case "mm²":
    case "mm^2":
    case "sqmm":
    case "mmpersegi":
    case "mmkuadrat":
    case "millimeter2":
    case "millimeterpersegi":
    case "millimeterkuadrat":
      return "mm2";

    /* -------------------------
       VOLUME
       ------------------------- */

    case "m3":
    case "m³":
    case "m^3":
    case "cbm":
    case "cum":
    case "meter3":
    case "meterkubik":
    case "metrekubik":
      return "m3";

    case "cm3":
    case "cm³":
    case "cm^3":
    case "cc":
    case "centimeter3":
    case "centimeterkubik":
      return "cm3";

    case "mm3":
    case "mm³":
    case "mm^3":
    case "millimeter3":
    case "millimeterkubik":
      return "mm3";

    /* -------------------------
       QUANTITY
       ------------------------- */

    case "pcs":
    case "pc":
    case "piece":
    case "pieces":
    case "buah":
      return "pcs";

    case "unit":
    case "units":
      return "unit";

    /* -------------------------
       CUSTOM
       ------------------------- */

    case "custom":
    case "customvalue":
    case "custom_value":
      return "custom";

    default:
      return "unit";
  }
}

/* =========================================================
   PRODUCT CALCULATION TYPE
   ========================================================= */

export function getCalculationType(
  product: ProductSchema,
): NormalizedCalculationType {
  const declaredType = normalizeCalculationType(
    product.calculationType ?? product.calculation_type,
  );

  // The product's pricing unit is the source of truth when an API has
  // supplied a generic "unit" fallback for a dimensional unit (m², cm³, ...).
  if (declaredType !== "unit") return declaredType;

  const unitType = [
    product.pricing_unit_symbol,
    product.pricing_unit_name,
    product.unit_symbol,
    product.unit_name,
    product.unitName,
    product.unit,
  ]
    .map(normalizeCalculationType)
    .find((type) => type !== "unit");

  return unitType ?? declaredType;
}

/* =========================================================
   TYPE CHECKS
   ========================================================= */

export function isLengthType(
  type: unknown,
): boolean {
  const normalized =
    normalizeCalculationType(type);

  return (
    normalized === "m" ||
    normalized === "cm" ||
    normalized === "mm"
  );
}

export function isAreaType(
  type: unknown,
): boolean {
  const normalized =
    normalizeCalculationType(type);

  return (
    normalized === "m2" ||
    normalized === "cm2" ||
    normalized === "mm2"
  );
}

export function isVolumeType(
  type: unknown,
): boolean {
  const normalized =
    normalizeCalculationType(type);

  return (
    normalized === "m3" ||
    normalized === "cm3" ||
    normalized === "mm3"
  );
}

export function isQuantityType(
  type: unknown,
): boolean {
  const normalized =
    normalizeCalculationType(type);

  return (
    normalized === "pcs" ||
    normalized === "unit"
  );
}

export function isCustomType(
  type: unknown,
): boolean {
  return (
    normalizeCalculationType(type) ===
    "custom"
  );
}

/* =========================================================
   LENGTH CONVERSION
   ---------------------------------------------------------
   Base unit = meter
   ========================================================= */

export function lengthToMeter(
  value: number,
  unit: LengthUnit | string,
): number {
  const n = toNumber(value);

  switch (
    normalizeCalculationType(unit)
  ) {
    case "m":
      return n;

    case "cm":
      return n / 100;

    case "mm":
      return n / 1000;

    default:
      return n;
  }
}

/* =========================================================
   AREA CONVERSION
   ---------------------------------------------------------
   Base unit = m²
   ========================================================= */

export function areaToM2(
  value: number,
  unit: AreaUnit | string,
): number {
  const n = toNumber(value);

  switch (
    normalizeCalculationType(unit)
  ) {
    case "m2":
      return n;

    case "cm2":
      return n / 10000;

    case "mm2":
      return n / 1_000_000;

    default:
      return n;
  }
}

/* =========================================================
   VOLUME CONVERSION
   ---------------------------------------------------------
   Base unit = m³
   ========================================================= */

export function volumeToM3(
  value: number,
  unit: VolumeUnit | string,
): number {
  const n = toNumber(value);

  switch (
    normalizeCalculationType(unit)
  ) {
    case "m3":
      return n;

    case "cm3":
      return n / 1_000_000;

    case "mm3":
      return n / 1_000_000_000;

    default:
      return n;
  }
}

/* =========================================================
   DIMENSION UNIT
   ---------------------------------------------------------
   Untuk produk luas/volume, dimensi input mengikuti
   satuan dasar yang sama:
   m²  -> dimensi m
   cm² -> dimensi cm
   mm² -> dimensi mm

   m³  -> dimensi m
   cm³ -> dimensi cm
   mm³ -> dimensi mm
   ========================================================= */

export function getDimensionUnit(
  product: ProductSchema,
): LengthUnit {
  const type =
    getCalculationType(product);

  switch (type) {
    case "cm":
    case "cm2":
    case "cm3":
      return "cm";

    case "mm":
    case "mm2":
    case "mm3":
      return "mm";

    default:
      return "m";
  }
}

/* =========================================================
   RESULT UNIT LABEL
   ========================================================= */

export function getResultUnit(
  product: ProductSchema,
): string {
  const type =
    getCalculationType(product);

  switch (type) {
    case "m":
      return "m";

    case "cm":
      return "cm";

    case "mm":
      return "mm";

    case "m2":
      return "m²";

    case "cm2":
      return "cm²";

    case "mm2":
      return "mm²";

    case "m3":
      return "m³";

    case "cm3":
      return "cm³";

    case "mm3":
      return "mm³";

    case "pcs":
      return "pcs";

    case "unit":
      return "unit";

    case "custom":
      return "custom";

    default:
      return "unit";
  }
}

/* =========================================================
   CALCULATION
   ========================================================= */

export function calculate(
  product: ProductSchema,
  values: CalcValues,
): CalcResult {
  const type =
    getCalculationType(product);

  const unitPrice = toNumber(
    product.price,
  );

  const qty = positiveNumber(
    values.qty,
  );

  /* =====================================================
     LENGTH
     ===================================================== */

  if (isLengthType(type)) {
    const width = positiveNumber(
      values.width,
    );

    const widthMeter =
      lengthToMeter(
        width,
        type,
      );

    const lengthPrice =
      widthMeter * unitPrice;

    const subtotal =
      lengthPrice * (qty || 1);

    return {
      unitValue: width,
      price: subtotal,

      breakdown: {
        type,

        width,
        widthMeter,

        qty,

        unitPrice,
        subtotal,
      },
    };
  }

  /* =====================================================
     AREA
     ===================================================== */

  if (isAreaType(type)) {
    const width = positiveNumber(
      values.width,
    );

    const height = positiveNumber(
      values.height,
    );

    const dimensionUnit =
      getDimensionUnit(product);

    const widthMeter =
      lengthToMeter(
        width,
        dimensionUnit,
      );

    const heightMeter =
      lengthToMeter(
        height,
        dimensionUnit,
      );

    const areaM2 =
      widthMeter * heightMeter;

    const area =
      width * height;

    const subtotal =
      areaM2 *
      unitPrice *
      (qty || 1);

    return {
      unitValue: area,
      price: subtotal,

      breakdown: {
        type,

        width,
        height,

        widthMeter,
        heightMeter,

        area,
        areaM2,

        qty,

        unitPrice,
        subtotal,
      },
    };
  }

  /* =====================================================
     VOLUME
     ===================================================== */

  if (isVolumeType(type)) {
    const width = positiveNumber(
      values.width,
    );

    const height = positiveNumber(
      values.height,
    );

    const depth = positiveNumber(
      values.depth,
    );

    const dimensionUnit =
      getDimensionUnit(product);

    const widthMeter =
      lengthToMeter(
        width,
        dimensionUnit,
      );

    const heightMeter =
      lengthToMeter(
        height,
        dimensionUnit,
      );

    const depthMeter =
      lengthToMeter(
        depth,
        dimensionUnit,
      );

    const volumeM3 =
      widthMeter *
      heightMeter *
      depthMeter;

    const volume =
      width *
      height *
      depth;

    const subtotal =
      volumeM3 *
      unitPrice *
      (qty || 1);

    return {
      unitValue: volume,
      price: subtotal,

      breakdown: {
        type,

        width,
        height,
        depth,

        widthMeter,
        heightMeter,
        depthMeter,

        volume,
        volumeM3,

        qty,

        unitPrice,
        subtotal,
      },
    };
  }

  /* =====================================================
     PCS / UNIT
     ===================================================== */

  if (isQuantityType(type)) {
    const quantity = qty;

    const subtotal =
      quantity * unitPrice;

    return {
      unitValue: quantity,
      price: subtotal,

      breakdown: {
        type,

        qty: quantity,

        unitPrice,
        subtotal,
      },
    };
  }

  /* =====================================================
     CUSTOM
     ===================================================== */

  if (isCustomType(type)) {
    const customValue =
      positiveNumber(
        values.customValue,
      );

    const subtotal =
      customValue * unitPrice;

    return {
      unitValue: customValue,
      price: subtotal,

      breakdown: {
        type,

        customValue,

        unitPrice,
        subtotal,
      },
    };
  }

  /* =====================================================
     FALLBACK
     ===================================================== */

  return {
    unitValue: 0,
    price: 0,

    breakdown: {
      type: "unit",
      qty: 0,
      unitPrice,
      subtotal: 0,
    },
  };
}

/* =========================================================
   VALIDATION
   ========================================================= */

export function validate(
  product: ProductSchema,
  values: CalcValues,
): boolean {
  const type =
    getCalculationType(product);

  const qty =
    positiveNumber(values.qty);

  /* LENGTH */

  if (isLengthType(type)) {
    return (
      positiveNumber(
        values.width,
      ) > 0 &&
      qty > 0
    );
  }

  /* AREA */

  if (isAreaType(type)) {
    return (
      positiveNumber(
        values.width,
      ) > 0 &&
      positiveNumber(
        values.height,
      ) > 0 &&
      qty > 0
    );
  }

  /* VOLUME */

  if (isVolumeType(type)) {
    return (
      positiveNumber(
        values.width,
      ) > 0 &&
      positiveNumber(
        values.height,
      ) > 0 &&
      positiveNumber(
        values.depth,
      ) > 0 &&
      qty > 0
    );
  }

  /* PCS / UNIT */

  if (isQuantityType(type)) {
    return qty > 0;
  }

  /* CUSTOM */

  if (isCustomType(type)) {
    return (
      positiveNumber(
        values.customValue,
      ) > 0
    );
  }

  return false;
}

/* =========================================================
   CART CONFIG COMPARISON
   ========================================================= */

function stableSerialize(
  value: any,
): string {
  if (
    value === null ||
    value === undefined
  ) {
    return "";
  }

  if (
    typeof value !== "object"
  ) {
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    return `[${value
      .map(stableSerialize)
      .join(",")}]`;
  }

  return `{${Object.keys(value)
    .sort()
    .map(
      (key) =>
        `${JSON.stringify(key)}:${stableSerialize(
          value[key],
        )}`,
    )
    .join(",")}}`;
}

export function isSameConfig(
  a: any,
  b: any,
): boolean {
  return (
    stableSerialize(a) ===
    stableSerialize(b)
  );
}

/* =========================================================
   CART MERGE
   ========================================================= */

export function mergeCartItems(
  cart: any[],
  newItem: any,
) {
  const found = cart.find(
    (item) =>
      item.productId ===
        newItem.productId &&
      item.product_id ===
        newItem.product_id &&
      item.variant_id ===
        newItem.variant_id &&
      item.product_type ===
        newItem.product_type &&
      item.assembled_id ===
        newItem.assembled_id &&
      isSameConfig(
        item.meta,
        newItem.meta,
      ) &&
      isSameConfig(
        item.assembled_spec,
        newItem.assembled_spec,
      ),
  );

  if (found) {
    return cart.map(
      (item) =>
        item === found
          ? {
              ...item,
              qty:
                Number(item.qty || 0) +
                Number(
                  newItem.qty || 0,
                ),

              price:
                Number(item.price || 0) +
                Number(
                  newItem.price || 0,
                ),
            }
          : item,
    );
  }

  return [
    ...cart,
    newItem,
  ];
}

/* =========================================================
   FORMAT
   ========================================================= */

export function formatRupiah(
  value: number,
): string {
  return `Rp ${toNumber(
    value,
  ).toLocaleString(
    "id-ID",
  )}`;
}

/* =========================================================
   OPTIONAL DISPLAY HELPERS
   ========================================================= */

export function formatUnitValue(
  value: number,
  unit: string,
): string {
  return `${toNumber(
    value,
  ).toLocaleString(
    "id-ID",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  )} ${unit}`;
}

export function getProductUnitLabel(
  product: ProductSchema,
): string {
  return (
    product.unit_name ||
    product.pricing_unit_name ||
    getResultUnit(product)
  );
}

