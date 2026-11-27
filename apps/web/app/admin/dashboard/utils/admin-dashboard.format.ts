//============================================================
//apps\web\app\admin\dashboard\utils\admin-dashboard.format.ts
//============================================================
export function formatDashboardNumber(value: number | string | null | undefined) {
  const number = Number(value ?? 0);
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(Number.isFinite(number) ? number : 0);
}

export function formatDashboardCurrency(value: number | string | null | undefined) {
  const number = Number(value ?? 0);
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(number) ? number : 0);
}

export function formatDashboardMonth(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", { month: "short", timeZone: "UTC" }).format(date);
}

export function formatDashboardUpdatedAt(value?: string) {
  if (!value) return "Belum diperbarui";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Belum diperbarui";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jayapura",
  }).format(date);
}
