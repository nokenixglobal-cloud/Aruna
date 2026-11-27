//======================================================
// apps\web\shared\unit-features\penjualan\utils\currency.ts
//======================================================

/* =====================================================
   TO NUMBER
===================================================== */

export function toNumber(value: unknown): number {
  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : 0;
}

/* =====================================================
   FORMAT RUPIAH
===================================================== */

export function formatRupiah(
  value: unknown,
  options?: {
    prefix?: boolean;
  }
): string {

  const amount = toNumber(value);

  const formatted = amount.toLocaleString(
    "id-ID",
  );

  return options?.prefix === false
    ? formatted
    : `Rp ${formatted}`;
}

/* =====================================================
   PARSE RUPIAH INPUT
===================================================== */

export function parseRupiah(
  value: string,
): number {

  if (!value) {
    return 0;
  }

  const numeric = value.replace(
    /\D/g,
    "",
  );

  return Number(numeric || 0);
}

/* =====================================================
   FORMAT INPUT
===================================================== */

export function formatRupiahInput(
  value: unknown,
): string {

  const amount = toNumber(value);

  if (amount <= 0) {
    return "";
  }

  return amount.toLocaleString(
    "id-ID",
  );
}