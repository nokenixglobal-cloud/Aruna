import type { AssetDisposal, DisposalStatus } from "../types/asset-disposal";

export function unwrapRows<T>(response: any): T[] {
  const payload = response?.data?.data ?? response?.data ?? response;
  return Array.isArray(payload) ? payload : [];
}

export function formatDisposalCurrency(value?: number | string | null) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

export function formatDisposalDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

export function getDisposalAssetName(disposal: AssetDisposal, assets: { id: string; nama_aset: string }[]) {
  return disposal.asset?.nama_aset || assets.find((asset) => asset.id === disposal.asset_id)?.nama_aset || "Aset tidak ditemukan";
}

export function disposalStatusLabel(status: DisposalStatus) {
  return ({ pending: "Menunggu", approved: "Disetujui", rejected: "Ditolak", executed: "Dieksekusi" } as const)[status] ?? status;
}

export function getApiErrorMessage(error: any, fallback: string) {
  const message = error?.response?.data?.message;
  return Array.isArray(message) ? message.join(" ") : message || fallback;
}
