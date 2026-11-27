export function formatReceiptMoney(value: unknown, currency = "IDR") {
  const amount = Number(value ?? 0);
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: currency || "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export function formatReceiptNumber(value: unknown) {
  const amount = Number(value ?? 0);
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export function formatReceiptDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit", month: "short", year: "numeric", timeZone: "UTC",
  }).format(date);
}

export function receiptSourceLabel(value?: string | null) {
  const source = String(value ?? "").trim().toUpperCase();
  if (source === "SYSTEM_PAYMENT") return "Langganan & Onboarding";
  if (source === "MARKETPLACE_PAYMENT") return "Pembayaran Marketplace";
  if (source === "COMPANY_ONBOARDING") return "Onboarding Company";
  if (source === "TENANT_ONBOARDING") return "Onboarding Tenant";
  if (source === "COMPANY_RENEWAL") return "Perpanjangan Company";
  if (source === "UNIT_RENEWAL") return "Perpanjangan Unit Usaha";
  if (source === "TENANT_RENEWAL") return "Perpanjangan Tenant";
  if (source === "ADDON_RENEWAL") return "Perpanjangan Add-on";
  if (source === "SUBSCRIPTION_RENEWAL") return "Perpanjangan Langganan";
  if (!source) return "Pendapatan Sistem";
  return source.replace(/[_-]+/g, " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function receiptReference(row: { invoice_no?: string | null; source_reference?: string | null; transaction_reference?: string | null }) {
  return row.invoice_no || row.source_reference || row.transaction_reference || "Tanpa referensi";
}
