//===========================================================================
//apps\web\shared\base-features\rfq-center\penawaran\utils\rfq-offer.utils.ts
//===========================================================================

export function formatRFQOfferDate(value: unknown, withTime = false) {
  if (!value) return "—";
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("id-ID", withTime
    ? { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }
    : { day: "numeric", month: "long", year: "numeric" });
}

export function formatRFQOfferMoney(value: unknown) {
  return value == null
    ? "Tidak dicantumkan"
    : new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value));
}

export function resolveRFQAttachmentUrl(value: string) {
  if (/^https?:\/\//i.test(value)) return value;
  const apiOrigin = String(process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/api\/?$/, "");
  return `${apiOrigin}${value.startsWith("/") ? value : `/${value}`}`;
}

export function parseRFQOfferPrice(value: unknown) {
  const digits = String(value ?? "").replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

export function parseRFQOfferQuantity(value: unknown) {
  const normalized = String(value ?? "").trim().replace(/,/g, "");
  const quantity = Number(normalized);
  return Number.isFinite(quantity) ? quantity : 0;
}

export function calculateRFQOfferTotal(
  items: Array<{ id: string; quantity: number | string }>,
  itemPrices: Record<string, string>,
  itemQuantities: Record<string, string> = {},
) {
  const total = items.reduce((sum, item) => {
    const quantity = itemQuantities[item.id] === undefined
      ? Number(item.quantity || 0)
      : parseRFQOfferQuantity(itemQuantities[item.id]);
    const lineTotal = quantity * parseRFQOfferPrice(itemPrices[item.id]);
    return sum + Math.round(lineTotal * 100) / 100;
  }, 0);
  return Math.round(total * 100) / 100;
}

export function calculateRFQOfferTax(total: number, rate: number, includesTax: boolean) {
  const safeTotal = Math.max(0, Number.isFinite(total) ? total : 0);
  const safeRate = Math.min(100, Math.max(0, Number.isFinite(rate) ? rate : 0));
  const tax = includesTax
    ? safeTotal * safeRate / (100 + safeRate || 100)
    : safeTotal * safeRate / 100;
  const amount = Math.round(tax * 100) / 100;
  const grandTotal = includesTax ? safeTotal : Math.round((safeTotal + amount) * 100) / 100;
  return { amount, grandTotal };
}

export function spellRFQOfferRupiah(value: number) {
  const number = Math.max(0, Math.round(Number.isFinite(value) ? value : 0));
  if (number === 0) return "Nol rupiah";
  const words = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
  const spell = (n: number): string => {
    if (n < 12) return words[n];
    if (n < 20) return `${spell(n - 10)} belas`;
    if (n < 100) return `${spell(Math.floor(n / 10))} puluh${n % 10 ? ` ${spell(n % 10)}` : ""}`;
    if (n < 200) return `seratus${n > 100 ? ` ${spell(n - 100)}` : ""}`;
    if (n < 1000) return `${spell(Math.floor(n / 100))} ratus${n % 100 ? ` ${spell(n % 100)}` : ""}`;
    if (n < 2000) return `seribu${n > 1000 ? ` ${spell(n - 1000)}` : ""}`;
    if (n < 1_000_000) return `${spell(Math.floor(n / 1000))} ribu${n % 1000 ? ` ${spell(n % 1000)}` : ""}`;
    if (n < 1_000_000_000) return `${spell(Math.floor(n / 1_000_000))} juta${n % 1_000_000 ? ` ${spell(n % 1_000_000)}` : ""}`;
    if (n < 1_000_000_000_000) return `${spell(Math.floor(n / 1_000_000_000))} miliar${n % 1_000_000_000 ? ` ${spell(n % 1_000_000_000)}` : ""}`;
    return `${spell(Math.floor(n / 1_000_000_000_000))} triliun${n % 1_000_000_000_000 ? ` ${spell(n % 1_000_000_000_000)}` : ""}`;
  };
  const result = `${spell(number)} rupiah`;
  return result.charAt(0).toLocaleUpperCase("id-ID") + result.slice(1);
}
