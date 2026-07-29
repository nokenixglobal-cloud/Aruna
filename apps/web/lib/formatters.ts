// =======================================================
// D:\aruna\apps\web\lib\formatters.ts
// GLOBAL FORMATTERS
// Source of truth: System Format Settings
// =======================================================

/* ======================= NUMBER ======================= */
export function formatNumber(
  value: number | string,
  settings: {
    thousand_separator: "." | "," | "space" | "none";
    decimal_separator: "." | ",";
    decimal_digits: number;
  }
) {
  const num =
    typeof value === "string" ? Number(value) : value;

  if (isNaN(num)) return "-";

  let fixed = num.toFixed(settings.decimal_digits);
  let [intPart, decPart] = fixed.split(".");

  // Thousand separator
  if (settings.thousand_separator !== "none") {
    const sep =
      settings.thousand_separator === "space"
        ? " "
        : settings.thousand_separator;

    intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  }

  return decPart
    ? `${intPart}${settings.decimal_separator}${decPart}`
    : intPart;
}

/* ======================= CURRENCY ======================= */
export function formatCurrency(
  value: number | string,
  settings: {
    thousand_separator: "." | "," | "space" | "none";
    decimal_separator: "." | ",";
    decimal_digits: number;
    currency_symbol: string;
    currency_position: "before" | "after";
    currency_space: boolean;
  }
) {
  const number = formatNumber(value, settings);
  if (number === "-") return "-";

  const space = settings.currency_space ? " " : "";

  return settings.currency_position === "before"
    ? `${settings.currency_symbol}${space}${number}`
    : `${number}${space}${settings.currency_symbol}`;
}

/* ======================= PERCENT ======================= */
export function formatPercent(
  value: number | string,
  settings: {
    percent_decimal: number;
    decimal_separator: "." | ",";
  }
) {
  const num =
    typeof value === "string" ? Number(value) : value;

  if (isNaN(num)) return "-";

  let fixed = num.toFixed(settings.percent_decimal);
  return fixed.replace(".", settings.decimal_separator) + "%";
}
