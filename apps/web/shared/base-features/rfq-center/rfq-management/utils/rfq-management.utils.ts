//=====================================================================================
//apps\web\shared\base-features\rfq-center\rfq-management\utils\rfq-management.utils.ts
//=====================================================================================

import type { ManagedRFQ, ManagedRFQStatus } from "../types/rfq-management.types";

export function formatManagementDate(value: unknown) {
  if (!value) return "Belum ditentukan";
  const date = new Date(String(value));
  return Number.isNaN(date.getTime())
    ? "Belum ditentukan"
    : date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export function mapManagedRFQ(row: Record<string, any>): ManagedRFQ {
  const rawStatus = String(row.status ?? "").toUpperCase();
  const status: ManagedRFQStatus = rawStatus === "PUBLISHED"
    ? "published"
    : rawStatus === "CLOSED" || rawStatus === "CANCELLED"
      ? "closed"
      : "draft";
  const city = [row.city_name, row.province_name].filter(Boolean).join(", ");

  return {
    id: String(row.id),
    code: String(row.internal_reference ?? "—"),
    title: String(row.title ?? "RFQ tanpa judul"),
    description: String(row.scope ?? ""),
    status,
    statusLabel: rawStatus === "PUBLISHED" ? "Dipublikasikan" : rawStatus === "CLOSED" ? "Ditutup" : rawStatus === "CANCELLED" ? "Dibatalkan" : "Draft",
    statusColor: rawStatus === "PUBLISHED" ? "blue" : rawStatus === "CLOSED" ? "emerald" : "gray",
    type: `${row.procurement_type === "both" ? "Barang & jasa" : row.procurement_type === "jasa" ? "Jasa" : "Barang"} · ${row.procurement_method === "tender" ? "Tender" : "Negosiasi"} · ${row.rfq_type === "tertutup" ? "Tertutup" : "Terbuka"}`,
    offers: Math.max(0, Number(row.offer_count ?? 0)),
    estimatedBudget: row.estimated_budget == null || row.estimated_budget === ""
      ? null
      : Number.isFinite(Number(row.estimated_budget)) ? Number(row.estimated_budget) : null,
    deadline: formatManagementDate(row.submission_deadline),
    updated: formatManagementDate(row.updated_at ?? row.created_at),
    city: city || "Lokasi belum tersedia",
    requestingUnitName: String(row.requesting_unit_name ?? "").trim(),
    coverImageUrl: String(row.cover_image_url ?? ""),
    coverImageName: String(row.cover_image_name ?? row.title ?? "Foto RFQ"),
  };
}

export function filterManagedRFQs(rfqs: ManagedRFQ[], query: string, filter: string) {
  const normalized = query.trim().toLocaleLowerCase("id-ID");
  return rfqs.filter((rfq) => {
    const matchesText = !normalized || [rfq.code, rfq.title, rfq.description, rfq.city]
      .some((value) => value.toLocaleLowerCase("id-ID").includes(normalized));
    return matchesText && (filter === "all" || rfq.status === filter);
  });
}
