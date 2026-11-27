//======================================================
// apps\web\shared\unit-features\penjualan\utils\formatter.ts
//======================================================

/* =====================================================
   EMPTY VALUE
===================================================== */

export function formatEmpty(
  value: unknown,
  fallback = "-",
): string {

  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return fallback;
  }

  return String(value);
}

/* =====================================================
   PHONE
===================================================== */

export function formatPhone(
  phone?: string | null,
): string {

  if (!phone) {
    return "-";
  }

  return phone.trim();
}

/* =====================================================
   CUSTOMER NAME
===================================================== */

export function formatCustomerName(
  name?: string | null,
): string {

  return formatEmpty(
    name,
    "Customer Umum",
  );
}

/* =====================================================
   WAREHOUSE
===================================================== */

export function formatWarehouse(
  warehouse?: string | null,
): string {

  return formatEmpty(
    warehouse,
    "-",
  );
}

/* =====================================================
   PRODUCT NAME
===================================================== */

export function formatProductName(
  name?: string | null,
): string {

  return formatEmpty(
    name,
  );
}

/* =====================================================
   UNIT NAME
===================================================== */

export function formatUnitName(
  name?: string | null,
): string {

  return formatEmpty(
    name,
    "Pcs",
  );
}