export function formatAddonDate(value: string | null | undefined) {
  if (!value) return "Belum tercatat";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Belum tercatat";
  return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

export function formatAddonAmount(value: number | string | null | undefined) {
  if (value === null || value === undefined || value === "") return "Belum tercatat";
  const amount = Number(value);
  return Number.isFinite(amount)
    ? new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount)
    : "Belum tercatat";
}

export function addonCycleLabel(value: string | null | undefined) {
  const cycle = String(value ?? "").toUpperCase();
  if (cycle === "MONTHLY") return "Bulanan";
  if (cycle === "YEARLY") return "Tahunan";
  return "Periode belum tercatat";
}
