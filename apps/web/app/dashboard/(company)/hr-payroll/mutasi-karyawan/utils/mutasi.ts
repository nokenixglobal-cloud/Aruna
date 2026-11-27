import type { MutasiFilterStatus, MutasiRecord, MutasiStatus } from "../types/mutasi";

export function unwrapPayload<T>(payload: unknown): T {
  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export function unwrapRows<T>(payload: unknown): T[] {
  const value = unwrapPayload<unknown>(payload);
  return Array.isArray(value) ? value as T[] : [];
}

export function formatMutasiDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getMutasiStatusLabel(status?: MutasiStatus | null) {
  switch (String(status ?? "").trim().toLowerCase()) {
    case "approved": return "Disetujui";
    case "rejected": return "Ditolak";
    case "pending": return "Menunggu Approval";
    default: return status || "—";
  }
}

export function getMutasiCounts(rows: MutasiRecord[]) {
  return rows.reduce((counts, row) => {
    const status = String(row.status).toLowerCase();
    counts.total += 1;
    if (status === "pending") counts.pending += 1;
    else if (status === "approved") counts.approved += 1;
    else if (status === "rejected") counts.rejected += 1;
    return counts;
  }, { total: 0, pending: 0, approved: 0, rejected: 0 });
}

export function matchesMutasiFilter(status: string, filter: MutasiFilterStatus) {
  return filter === "all" || String(status).toLowerCase() === filter;
}

export function normalizeMutasiPlacement(
  unitId: string | null | undefined,
  companyName: string | null | undefined,
  units: { unit_uuid: string; unit_name: string }[] = [],
) {
  if (!unitId) return companyName || "Kantor Pusat";
  return units.find((unit) => unit.unit_uuid === unitId)?.unit_name || "Unit Usaha";
}
