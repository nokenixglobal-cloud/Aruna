//===============================================================
//apps\web\app\admin\tenants-seller\utils\tenant-seller-format.ts
//===============================================================
export function formatTenantDate(value: string | null | undefined): string {
  if (!value) return "Belum tercatat";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Belum tercatat";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function getTenantBillingCycleLabel(value: string | null | undefined): string {
  const cycle = String(value ?? "").trim().toUpperCase();
  if (cycle === "MONTHLY") return "Bulanan";
  if (cycle === "YEARLY") return "Tahunan";
  return "Periode belum tercatat";
}

export function formatTenantAmount(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "Belum tercatat";
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "Belum tercatat";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}
