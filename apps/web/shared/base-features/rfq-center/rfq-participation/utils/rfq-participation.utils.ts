//===========================================================================================
//apps\web\shared\base-features\rfq-center\rfq-participation\utils\rfq-participation.utils.ts
//===========================================================================================

import type { RFQParticipationFilter, RFQParticipationRecord } from "../types/rfq-participation.types";

export function mapRFQParticipation(row: Record<string, any>): RFQParticipationRecord {
  return {
    offerId: row.offer_id ? String(row.offer_id) : null,
    rfqId: String(row.rfq_id),
    reference: String(row.internal_reference ?? "—"),
    title: String(row.title ?? "RFQ tanpa judul"),
    coverImageUrl: String(row.cover_image_url ?? ""),
    coverImageName: String(row.cover_image_name ?? row.title ?? "Foto RFQ"),
    ownerName: String(row.owner_name ?? "Penyelenggara RFQ"),
    ownerType: row.owner_type === "TENANT" ? "TENANT" : "COMPANY",
    ownerLogoUrl: String(row.owner_logo_url ?? ""),
    requestingUnitName: String(row.requesting_unit_name ?? ""),
    requestingUnitLogo: String(row.requesting_unit_logo ?? ""),
    currentTotal: row.current_grand_total == null ? null : Number(row.current_grand_total),
    initialGrandTotal: row.original_grand_total == null ? null : Number(row.original_grand_total),
    currentTotalLabel: String(row.current_total_label ?? (row.offer_id ? "Grand total penawaran" : "Partisipasi")),
    latestRoundNumber: row.latest_round_number == null ? null : Number(row.latest_round_number),
    latestRoundStatus: row.latest_round_status == null ? null : String(row.latest_round_status).toUpperCase(),
    latestRoundProposerType: row.latest_round_proposer_type == null ? null : String(row.latest_round_proposer_type).toUpperCase(),
    latestAcceptedAt: String(row.latest_accepted_at ?? ""),
    durationDays: Number(row.current_duration_days ?? row.duration_days ?? 0),
    offerStatus: String(row.offer_status ?? "NOT_SUBMITTED").toUpperCase(),
    rfqStatus: String(row.rfq_status ?? "").toUpperCase(),
    isOpen: row.is_open_for_offers === true || row.is_open_for_offers === "true",
    procurementType: String(row.procurement_type ?? "barang"),
    procurementMethod: String(row.procurement_method ?? "nego"),
    rfqType: String(row.rfq_type ?? "terbuka"),
    submittedAt: String(row.submitted_at ?? ""),
    updatedAt: String(row.updated_at ?? row.submitted_at ?? row.followed_at ?? ""),
    followedAt: String(row.followed_at ?? ""),
    deadline: String(row.submission_deadline ?? ""),
    location: [row.city_name, row.province_name].filter(Boolean).join(", ") || "Lokasi tidak dicantumkan",
  };
}

export function filterRFQParticipations(records: RFQParticipationRecord[], query: string, filter: RFQParticipationFilter) {
  const normalized = query.trim().toLocaleLowerCase("id-ID");
  return records.filter((record) => {
    const matchesQuery = !normalized || [record.reference, record.title, record.ownerName, record.location]
      .some((value) => value.toLocaleLowerCase("id-ID").includes(normalized));
    return matchesQuery && (filter === "all" || record.offerStatus === filter);
  });
}

export function formatRFQParticipationDate(value: string) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export function formatRFQParticipationMoney(value: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

export function offerStatusPresentation(record: RFQParticipationRecord) {
  if (record.offerStatus === "NOT_SUBMITTED") return { label: "Diikuti · belum ditawar", color: "blue" as const };
  if (record.offerStatus === "ACCEPTED") return { label: "Penawaran diterima", color: "emerald" as const };
  if (record.offerStatus === "REJECTED") return { label: "Penawaran ditolak", color: "red" as const };
  if (record.offerStatus === "WITHDRAWN") return { label: "Dibatalkan", color: "gray" as const };
  if (record.latestRoundStatus === "PROPOSED" && record.latestRoundProposerType === "OWNER") return { label: "Tanggapan Anda diperlukan", color: "amber" as const };
  if (record.latestRoundStatus === "PROPOSED" && record.latestRoundProposerType === "SUPPLIER") return { label: "Menunggu keputusan RFQ", color: "blue" as const };
  return record.rfqStatus === "CLOSED"
    ? { label: "Menunggu keputusan", color: "amber" as const }
    : { label: "Menunggu ditinjau", color: "blue" as const };
}

export function rfqLifecyclePresentation(record: RFQParticipationRecord) {
  if (record.isOpen) return { label: "Penerimaan aktif", color: "emerald" as const };
  if (record.rfqStatus === "CLOSED") return { label: "RFQ ditutup", color: "gray" as const };
  if (record.rfqStatus === "CANCELLED") return { label: "RFQ dibatalkan", color: "red" as const };
  if (record.rfqStatus === "PUBLISHED") return { label: "Tenggat berakhir", color: "amber" as const };
  return { label: "RFQ tidak aktif", color: "gray" as const };
}
