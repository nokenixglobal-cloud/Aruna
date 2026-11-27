import type { AssetMovementRow } from "../types/asset-movement";

export function unwrapRows<T>(response: any): T[] {
  const value = response?.data?.data ?? response?.data ?? response;
  return Array.isArray(value) ? value : [];
}

export function formatMovementDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

export function movementSearchText(row: AssetMovementRow) {
  return [
    row.asset?.nama_aset,
    row.asset?.kategori?.name,
    row.dari_lokasi?.name,
    row.ke_lokasi?.name,
    row.keterangan,
    row.tanggal_mutasi ?? row.tanggal_mulai,
  ].filter(Boolean).join(" ").toLocaleLowerCase("id-ID");
}
