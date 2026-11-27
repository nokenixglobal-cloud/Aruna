export function formatRetentionDate(value: string | null) {
  if (!value) return "Belum pernah diubah";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Belum pernah diubah";
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export function formatRetentionDays(days: number) {
  if (!Number.isFinite(days) || days <= 0) return "—";
  const years = Math.floor(days / 365);
  const remainingDays = days % 365;
  const months = Math.floor(remainingDays / 30);
  const remainder = remainingDays % 30;
  return [years ? `${years} tahun` : "", months ? `${months} bulan` : "", remainder || (!years && !months) ? `${remainder || days} hari` : ""].filter(Boolean).join(" ");
}
