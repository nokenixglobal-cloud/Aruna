import type { AssetMaintenance, MaintenanceStatus } from "../types/asset-maintenance.types";

export function unwrapMaintenanceRows<T>(response: any): T[] {
  const payload = response?.data?.data ?? response?.data ?? response;
  return Array.isArray(payload) ? payload : [];
}

export function maintenanceErrorMessage(error: any, fallback: string) {
  const message = error?.response?.data?.message;
  return Array.isArray(message) ? message.join(" ") : message || fallback;
}

export function maintenanceCurrency(value?: number | string | null) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value) || 0);
}

export function maintenanceDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

export function maintenanceAssetName(row: AssetMaintenance, assets: { id: string; nama_aset: string }[]) {
  return row.asset?.nama_aset || assets.find((asset) => asset.id === row.asset_id)?.nama_aset || "Aset tidak ditemukan";
}

export function maintenanceStatusLabel(status: MaintenanceStatus) {
  const labels: Record<MaintenanceStatus, string> = {
    draft: "Draf", pending_approval: "Menunggu Persetujuan", approved: "Disetujui", rejected: "Ditolak",
    scheduled: "Terjadwal", in_progress: "Sedang Dikerjakan", completed: "Selesai", cancelled: "Dibatalkan",
  };
  return labels[status] ?? status;
}

export function maintenanceTypeLabel(type: string) {
  return type === "preventive" ? "Preventif" : "Perbaikan";
}
