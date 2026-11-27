//==========================================================================
//apps\web\shared\base-features\pengaturan\security\utils\security.format.ts
//==========================================================================
export function formatSecurityTimestamp(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export function describeSecurityDevice(value?: string | null) {
  if (!value) return "Informasi perangkat tidak tersedia";
  return value.length > 100 ? `${value.slice(0, 97)}…` : value;
}
