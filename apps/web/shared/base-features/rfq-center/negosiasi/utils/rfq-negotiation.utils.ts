//=================================================================================
//apps\web\shared\base-features\rfq-center\negosiasi\utils\rfq-negotiation.utils.ts
//=================================================================================

export function formatNegotiationMoney(value: unknown) {
  const amount = Number(value ?? 0);
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number.isFinite(amount) ? amount : 0);
}

export function formatNegotiationDate(value: unknown, withTime = false) {
  if (!value) return "—";
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("id-ID", withTime
    ? { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }
    : { day: "numeric", month: "short", year: "numeric" });
}

export function parseNegotiationPrice(value: unknown) {
  return Number(String(value ?? "").replace(/\D/g, "")) || 0;
}

export function calculateNegotiationAmounts(total: number, ppnRate: number) {
  const safeTotal = Math.max(0, Number(total) || 0);
  const safeRate = Math.min(100, Math.max(0, Number(ppnRate) || 0));
  const ppnAmount = Math.round((safeTotal * safeRate / 100) * 100) / 100;
  return { ppnAmount, grandTotal: Math.round((safeTotal + ppnAmount) * 100) / 100 };
}
