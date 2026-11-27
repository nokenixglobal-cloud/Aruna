//==============================================================================
//apps\web\shared\base-features\pengaturan\audit-log\utils\audit-log.format.ts
//==============================================================================
export function formatAuditTimestamp(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(date);
}
