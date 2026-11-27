// ===================================================
// apps\web\shared\unit-features\products\products-create\utils\productNumber.ts
// ===================================================

/**
 * Convert product number input into a JavaScript number.
 *
 * Format angka yang digunakan aplikasi:
 *
 * - Koma = thousands separator
 * - Titik = decimal separator
 *
 * Examples:
 * - ""          -> null
 * - null        -> null
 * - undefined   -> null
 * - "10"        -> 10
 * - "10.50"     -> 10.5
 * - "1,000"     -> 1000
 * - "1,000.50"  -> 1000.5
 * - "1,500.25"  -> 1500.25
 * - 1000        -> 1000
 */
export function toProductNumber(
  value: unknown
): number | null {
  if (
    value === "" ||
    value === null ||
    value === undefined
  ) {
    return null;
  }

  if (typeof value === "number") {
    return Number.isFinite(value)
      ? value
      : null;
  }

  const raw =
    String(value).trim();

  if (!raw) {
    return null;
  }

  /*
   * Format Inggris:
   *
   * 1,000.50
   *
   * Koma = thousands
   * Titik = decimal
   *
   * Jadi cukup hapus koma.
   */
  const normalized =
    raw.replace(/,/g, "");

  const result =
    Number(normalized);

  return Number.isFinite(result)
    ? result
    : null;
}

/**
 * Convert a product number into a safe numeric value.
 *
 * Useful when the API requires a number instead of null.
 */
export function toProductNumberOrZero(
  value: unknown
): number {
  return (
    toProductNumber(value) ?? 0
  );
}