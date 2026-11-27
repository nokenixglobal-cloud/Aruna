//=============================================================================================
//apps\web\shared\base-features\rfq-center\penawaran-masuk\components\IncomingOffersSummary.tsx
//=============================================================================================
"use client";

import { Building2, CircleDollarSign, Clock3, FileCheck2 } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import type { IncomingOffer } from "../types/incoming-offers.types";
import { formatIncomingOfferMoney } from "../utils/incoming-offers.utils";

export default function IncomingOffersSummary({ offers }: { offers: IncomingOffer[] }) {
  const active = offers.filter((offer) => String(offer.status).toUpperCase() === "SUBMITTED");
  const companyCount = new Set(offers.filter((offer) => offer.bidder_type === "COMPANY").map((offer) => offer.bidder_display_name)).size;
  const tenantCount = new Set(offers.filter((offer) => offer.bidder_type === "TENANT").map((offer) => offer.bidder_display_name)).size;
  const items = [
    { label: "Penawaran diterima", value: String(offers.length), note: `${active.length} menunggu peninjauan`, icon: FileCheck2, tint: "text-sky-600 bg-sky-500/10" },
    { label: "Nilai penawaran aktif", value: formatIncomingOfferMoney(active.reduce((sum, offer) => sum + Number(offer.grand_total || 0), 0)), note: "Akumulasi grand total", icon: CircleDollarSign, tint: "text-emerald-600 bg-emerald-500/10" },
    { label: "Pihak yang mengajukan", value: String(new Set(offers.map((offer) => offer.bidder_display_name)).size), note: `${companyCount} company · ${tenantCount} tenant`, icon: Building2, tint: "text-violet-600 bg-violet-500/10" },
    { label: "Perlu ditinjau", value: String(active.length), note: active.length ? "Pilih penawaran untuk melihat detail" : "Tidak ada penawaran tertunda", icon: Clock3, tint: "text-amber-600 bg-amber-500/10" },
  ];
  return <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Ringkasan penawaran masuk">
    {items.map(({ label, value, note, icon: Icon, tint }) => <GlassCard key={label} className="!rounded-2xl !p-4 sm:!p-5">
      <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-xs font-semibold text-[var(--text-soft)]">{label}</p><p className="mt-2 truncate text-xl font-extrabold tracking-tight text-[var(--fg)] sm:text-2xl">{value}</p></div><span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tint}`}><Icon size={19} /></span></div>
      <p className="mt-2 truncate text-[11px] text-[var(--text-soft)]">{note}</p>
    </GlassCard>)}
  </section>;
}
