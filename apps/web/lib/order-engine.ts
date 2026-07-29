/* =========================================================
   D:\aruna\apps\web\lib\order-engine.ts
   ========================================================= */

/* =========================================================
   D:\aruna\apps\web\lib\order-engine.ts
   ========================================================= */

export type CalculationType =
  | "m2"
  | "m3"
  | "m1"
  | "pcs"
  | "unit"
  | "custom"
  | "cm2"
  | "cm3"
  | "cm1"
  | "mm2"
  | "mm3"
  | "mm1";

export type ProductSchema = {
  id: string;
  name: string;
  price: number;
  unit_name?: string;
  pricing_unit_name?: string;
  calculationType: CalculationType;
  calculation_type?: string;
  description?: string;
};

export type CalcValues = {
  width?: number;
  height?: number;
  depth?: number;
  qty?: number;
  customValue?: number;
};

export type CalcResult = {
  unitValue: number;
  price: number;
  breakdown?: Record<string, any>;
};

/* ================= HELPERS ================= */

function getCalcType(product: ProductSchema): string {
  return (
    product.calculationType ||
    product.calculation_type ||
    "unit"
  ).toLowerCase();
}

function isArea(type: string) {
  return /2$/.test(type);
}

function isVolume(type: string) {
  return /3$/.test(type);
}

function isLength(type: string) {
  return /1$/.test(type);
}

/* ================= CALCULATION ================= */

export function calculate(
  product: ProductSchema,
  v: CalcValues
): CalcResult {
  const width = Number(v.width || 0);
  const height = Number(v.height || 0);
  const depth = Number(v.depth || 0);
  const qty = Number(v.qty || 0);
  const price = Number(product.price || 0);

  const type = getCalcType(product);

  /* ===== AREA : m2 / cm2 / mm2 ===== */
  if (isArea(type)) {
    const area = width * height;

    return {
      unitValue: area,
      price: area * price * (qty || 1),
      breakdown: {
        width,
        height,
        area,
        qty,
      },
    };
  }

  /* ===== VOLUME : m3 / cm3 / mm3 ===== */
  if (isVolume(type)) {
    const volume = width * height * depth;

    return {
      unitValue: volume,
      price: volume * price * (qty || 1),
      breakdown: {
        width,
        height,
        depth,
        volume,
        qty,
      },
    };
  }

  /* ===== LENGTH : m1 / cm1 / mm1 ===== */
  if (isLength(type)) {
    const length = width;

    return {
      unitValue: length,
      price: length * price * (qty || 1),
      breakdown: {
        length,
        qty,
      },
    };
  }

  /* ===== PCS / UNIT ===== */
  if (type === "pcs" || type === "unit") {
    return {
      unitValue: qty,
      price: qty * price,
      breakdown: { qty },
    };
  }

  /* ===== CUSTOM ===== */
  if (type === "custom") {
    const val = Number(v.customValue || 0);

    return {
      unitValue: val,
      price: val * price,
      breakdown: {
        customValue: val,
      },
    };
  }

  return {
    unitValue: 0,
    price: 0,
  };
}

/* ================= VALIDATION ================= */

export function validate(
  product: ProductSchema,
  v: CalcValues
) {
  const type = getCalcType(product);

  if (isArea(type)) {
    return (
      Number(v.width || 0) > 0 &&
      Number(v.height || 0) > 0 &&
      Number(v.qty || 0) > 0
    );
  }

  if (isVolume(type)) {
    return (
      Number(v.width || 0) > 0 &&
      Number(v.height || 0) > 0 &&
      Number(v.depth || 0) > 0 &&
      Number(v.qty || 0) > 0
    );
  }

  if (isLength(type)) {
    return (
      Number(v.width || 0) > 0 &&
      Number(v.qty || 0) > 0
    );
  }

  if (type === "pcs" || type === "unit") {
    return Number(v.qty || 0) > 0;
  }

  if (type === "custom") {
    return Number(v.customValue || 0) > 0;
  }

  return false;
}

/* ================= CART MERGE ================= */

export function isSameConfig(a: any, b: any) {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function mergeCartItems(
  cart: any[],
  newItem: any
) {
  const found = cart.find(
    (i) =>
      i.productId === newItem.productId &&
      isSameConfig(i.meta, newItem.meta)
  );

  if (found) {
    return cart.map((i) =>
      i === found
        ? {
            ...i,
            qty: i.qty + newItem.qty,
          }
        : i
    );
  }

  return [...cart, newItem];
}

/* ================= FORMAT ================= */

export function formatRupiah(n: number) {
  return `Rp ${Number(n || 0).toLocaleString(
    "id-ID"
  )}`;
}