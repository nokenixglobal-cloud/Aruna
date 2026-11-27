//=======================================================================================
//apps\web\shared\base-features\rfq-center\negosiasi\components\RFQNegotiationHistory.tsx
//=======================================================================================

"use client";

import { ArrowDownUp, Clock3, FileText } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatusPill from "@/components/ui/common/StatusPill";
import type { RFQNegotiationRound } from "../types/rfq-negotiation.types";
import { formatNegotiationDate, formatNegotiationMoney } from "../utils/rfq-negotiation.utils";

const roundStatus = (status: string) => {
  if (status === "ACCEPTED") return { label: "Disepakati", color: "emerald" as const };
  if (status === "DECLINED") return { label: "Ditolak", color: "rose" as const };
  if (status === "SUPERSEDED") return { label: "Digantikan", color: "gray" as const };
  return { label: "Menunggu tanggapan", color: "amber" as const };
};

export default function RFQNegotiationHistory({ rounds }: { rounds: RFQNegotiationRound[] }) {
  return (
    <GlassCard className="!rounded-3xl !p-4 sm:!p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-500/10 text-violet-600"><ArrowDownUp size={17} /></span>
          <div><h2 className="text-sm font-extrabold">Riwayat negosiasi</h2><p className="text-[10px] text-[var(--text-soft)]">Nama pengaju dan keputusan tiap putaran tercatat di sini.</p></div>
        </div>
        <span className="rounded-full bg-[var(--surface-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--text-soft)]">{rounds.length} putaran</span>
      </div>

      {rounds.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-[var(--border-soft)] p-5 text-center"><p className="text-xs font-semibold">Belum ada revisi harga</p><p className="mt-1 text-[10px] text-[var(--text-soft)]">Penawaran supplier menjadi acuan awal. Revisi pertama akan tercatat di sini.</p></div>
      ) : (
        <div className="mt-4 space-y-2">
          {rounds.map((round) => {
            const status = roundStatus(round.status);
            return (
              <article key={round.id} className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/40 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2"><span className="rounded-lg bg-[var(--brand-primary-soft)] px-2 py-1 text-[9px] font-extrabold text-[var(--brand-primary)]">PUTARAN {round.round_number}</span><span className="text-xs font-bold">Revisi dari {round.proposer_name || (round.proposer_type === "OWNER" ? "Pembuat RFQ" : "Supplier")}</span></div>
                  <StatusPill color={status.color} label={status.label} size="xs" />
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-extrabold text-[var(--brand-primary)]">{formatNegotiationMoney(round.grand_total)}</p><p className="inline-flex items-center gap-1 text-[10px] text-[var(--text-soft)]"><Clock3 size={12} />{round.status === "ACCEPTED" ? (round.accepted_at ? `Disetujui ${formatNegotiationDate(round.accepted_at, true)}` : "Disetujui") : `Dikirim ${formatNegotiationDate(round.created_at, true)}`}</p></div>
                {round.status === "ACCEPTED" && <p className="mt-2 rounded-xl border border-emerald-500/15 bg-emerald-500/5 px-3 py-2 text-[10px] font-semibold text-emerald-800">Disetujui oleh {round.accepted_party_name || "pihak penerima"}{round.accepted_by_user_name ? ` · ${round.accepted_by_user_name}` : ""}</p>}
                {round.message && <p className="mt-2 whitespace-pre-line rounded-xl bg-[var(--card)]/70 p-3 text-xs leading-5 text-[var(--text-soft)]">{round.message}</p>}
                <details className="mt-2"><summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-[10px] font-bold text-[var(--brand-primary)]"><FileText size={12} />Lihat rincian harga</summary><div className="mt-2 space-y-1.5">{round.items.map((item) => <div key={item.rfq_item_id} className="flex items-center justify-between gap-3 rounded-lg bg-[var(--card)]/65 px-3 py-2 text-[10px]"><span className="min-w-0 truncate">{item.item_name} · {Number(item.quantity).toLocaleString("id-ID")} {item.unit_name}</span><span className="shrink-0 font-bold">{formatNegotiationMoney(item.unit_price)}</span></div>)}</div></details>
              </article>
            );
          })}
        </div>
      )}
    </GlassCard>
  );
}
