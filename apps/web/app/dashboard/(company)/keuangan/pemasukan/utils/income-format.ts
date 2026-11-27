export function incomeAmount(value: number | string | null | undefined) {
  const amount = Number(value ?? 0);
  return `Rp ${Math.round(Number.isFinite(amount) ? amount : 0).toLocaleString("id-ID")}`;
}

export function incomeDateLabel(value?: string | null) {
  if (!value) return "Tanggal tidak tersedia";
  const dateOnly = String(value).slice(0, 10);
  const [year, month, day] = dateOnly.split("-").map(Number);
  if (!year || !month || !day) return "Tanggal tidak tersedia";
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(year, month - 1, day));
}

export function currentMonthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}
