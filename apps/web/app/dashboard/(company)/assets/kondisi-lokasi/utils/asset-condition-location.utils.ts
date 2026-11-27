import type { CompanyAssetRow } from "../types/asset-condition-location";

export function unwrapRows<T>(response: any): T[] {
  const value = response?.data?.data ?? response?.data ?? response;
  return Array.isArray(value) ? value : [];
}

export function formatAssetDate(value?: string | null) {
  if (!value) return "—";
  const normalized = String(value).slice(0, 10);
  const date = new Date(`${normalized}T12:00:00`);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function assetConditionLocationSearchText(asset: CompanyAssetRow) {
  return [
    asset.nama_aset,
    asset.kategori?.name,
    asset.kondisi?.name,
    asset.location?.name,
    asset.status?.name,
  ].filter(Boolean).join(" ").toLocaleLowerCase("id-ID");
}

export function getConditionTone(name?: string | null) {
  const normalized = name?.toLocaleLowerCase("id-ID") ?? "";
  if (normalized.includes("baik") || normalized.includes("normal")) return "success" as const;
  if (normalized.includes("rawat") || normalized.includes("perbaikan") || normalized.includes("rusak")) return "warning" as const;
  return "neutral" as const;
}
