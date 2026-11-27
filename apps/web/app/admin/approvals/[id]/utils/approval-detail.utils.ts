//================================================================
//apps\web\app\admin\approvals\[id]\utils\approval-detail.utils.ts
//================================================================
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
export const API_ORIGIN = API.replace(/\/api\/?$/, "");

export function fileUrl(path: string) {
  return /^https?:\/\//i.test(path) ? path : `${API_ORIGIN}${path}`;
}

export function asRecord(value: unknown): Record<string, any> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, any>
    : {};
}

export function firstValue(data: Record<string, any>, keys: string[]) {
  for (const key of keys) {
    const value = data[key];
    if (value !== null && value !== undefined && String(value).trim()) return value;
  }
  return null;
}

export function humanizeKey(key: string) {
  return key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function isNominalField(key: string) {
  const normalized = key.toLowerCase().replace(/[_-]+/g, " ").trim();
  return /^(total|subtotal|grand total|nominal|harga|price|amount|biaya|fee|cost|tarif|diskon|discount|pajak|tax|payment)$/.test(normalized)
    || /\b(nominal|harga|price|amount|biaya|fee|cost|tarif|diskon|discount|pajak|tax|payment amount)\b/.test(normalized)
    || /\b(total|subtotal|grand total)$/.test(normalized);
}

function formatRupiah(value: unknown): string | null {
  const raw = typeof value === "number" ? value : Number(String(value).replace(/[^\d-]/g, ""));
  if (!Number.isFinite(raw)) return null;
  const grouped = Math.round(raw).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `Rp ${grouped}`;
}

export function displayValue(value: unknown, fieldKey = ""): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Ya" : "Tidak";
  if (Array.isArray(value)) return value.map((item) => displayValue(item)).join(", ");
  if (typeof value === "object") {
    return Object.entries(value as Record<string, unknown>)
      .map(([key, nested]) => `${humanizeKey(key)}: ${displayValue(nested, key)}`)
      .join(" · ");
  }
  if (isNominalField(fieldKey)) return formatRupiah(value) ?? String(value);
  return String(value);
}
