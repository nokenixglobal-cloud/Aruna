//=======================================================================================
//apps\web\shared\base-features\rfq-center\penawaran-masuk\utils\incoming-offers.utils.ts
//=======================================================================================

import type { IncomingOfferStatusStyle } from "../types/incoming-offers.types";

export function formatIncomingOfferMoney(value: unknown) {
  const amount = Number(value ?? 0);
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export function formatIncomingOfferDate(value: unknown, withTime = false) {
  if (!value) return "—";
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("id-ID", withTime
    ? { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }
    : { day: "numeric", month: "long", year: "numeric" });
}

export function incomingOfferStatus(status: unknown): IncomingOfferStatusStyle {
  const value = String(status ?? "SUBMITTED").toUpperCase();
  if (value === "ACCEPTED") return { label: "Diterima", className: "border-emerald-500/20 bg-emerald-500/10 text-emerald-700" };
  if (value === "REJECTED") return { label: "Ditolak", className: "border-rose-500/20 bg-rose-500/10 text-rose-700" };
  if (value === "WITHDRAWN") return { label: "Ditarik", className: "border-slate-500/20 bg-slate-500/10 text-slate-600" };
  return { label: "Menunggu ditinjau", className: "border-sky-500/20 bg-sky-500/10 text-sky-700" };
}

export function incomingOfferDisplayStatus(offer: { status?: unknown; negotiation?: { status?: string } | null }) {
  if (String(offer.negotiation?.status ?? "").toUpperCase() === "PROPOSED") {
    return { label: "Negosiasi berjalan", className: "border-violet-500/20 bg-violet-500/10 text-violet-700" };
  }
  return incomingOfferStatus(offer.status);
}

export function incomingOfferPricingLabel(offer: { negotiation?: { round_number?: number | string; status?: string } | null }) {
  if (!offer.negotiation) return "Penawaran awal";
  const round = Number(offer.negotiation.round_number) || 1;
  const status = String(offer.negotiation.status ?? "").toUpperCase();
  if (status === "ACCEPTED") return `Putaran negosiasi ke-${round} · Disepakati`;
  if (status === "PROPOSED") return `Putaran negosiasi ke-${round} · Menunggu tanggapan`;
  return `Putaran negosiasi ke-${round}`;
}

export function incomingOfferNegotiationAuthor(offer: { negotiation?: { proposer_type?: string } | null }) {
  if (offer.negotiation?.proposer_type === "OWNER") return "Revisi terakhir dari Pemilik Pekerjaan";
  if (offer.negotiation?.proposer_type === "SUPPLIER") return "Revisi terakhir dari Penyedia";
  return "";
}

export function incomingOfferTotal(offers: Array<{ grand_total?: unknown; status?: unknown }>) {
  return offers
    .filter((offer) => String(offer.status ?? "").toUpperCase() === "SUBMITTED")
    .reduce((sum, offer) => sum + (Number(offer.grand_total) || 0), 0);
}
