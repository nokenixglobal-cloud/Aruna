export function formatCashLedgerMoney(value: unknown, currency = "IDR") {
  const amount = Number(value ?? 0);
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: currency || "IDR", maximumFractionDigits: 0 })
    .format(Number.isFinite(amount) ? amount : 0);
}

export function formatCashLedgerNumber(value: unknown) {
  const amount = Number(value ?? 0);
  return Math.round(Number.isFinite(amount) ? amount : 0).toLocaleString("id-ID");
}

export function formatCashLedgerDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(date);
}

export function cashDirectionLabel(direction?: string | null) {
  return String(direction).toUpperCase() === "IN" ? "Uang Masuk" : "Uang Keluar";
}

export function cashSourceLabel(value?: string | null) {
  const source = String(value ?? "").trim().toUpperCase();
  if (source === "SYSTEM_PAYMENT") return "Pembayaran System";
  if (source === "MARKETPLACE_PAYMENT") return "Pembayaran Marketplace";
  if (source === "MARKETPLACE_SELLER_SETTLEMENT") return "Pembayaran Penjual Marketplace";
  if (source === "SYSTEM_TAX_PAYMENT") return "Setoran Pajak System";
  if (source === "MANUAL_MUTATION_IN") return "Mutasi Manual · Uang Masuk";
  if (source === "MANUAL_MUTATION_OUT") return "Mutasi Manual · Uang Keluar";
  if (!source) return "Mutasi kas/bank";
  return source.replace(/[_-]+/g, " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}
