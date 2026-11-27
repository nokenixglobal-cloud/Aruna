//===========================================================================================
//apps\web\shared\base-features\rfq-center\negosiasi\components\RFQNegotiationAcceptModal.tsx
//===========================================================================================

"use client";

import { BadgeCheck, CircleDollarSign, ShieldCheck } from "lucide-react";
import BaseModal from "@/components/modals/BaseModal";
import type { RFQNegotiationContext, RFQNegotiationRound } from "../types/rfq-negotiation.types";
import { formatNegotiationDate, formatNegotiationMoney } from "../utils/rfq-negotiation.utils";

type Props = {
  open: boolean;
  data: RFQNegotiationContext;
  round: RFQNegotiationRound;
  accepting: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export default function RFQNegotiationAcceptModal({ open, data, round, accepting, onClose, onConfirm }: Props) {
  const proposer = round.proposer_type === "OWNER" ? data.rfq.owner_name : data.offer.bidder_display_name;
  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title="Setujui kesepakatan negosiasi?"
      subtitle="Pastikan nilai dan komitmen pada revisi terakhir sudah sesuai."
      icon={<BadgeCheck size={20} />}
      size="md"
      role="alertdialog"
      closeOnOverlay={!accepting}
      closeOnEsc={!accepting}
      footer={<div className="flex flex-wrap justify-end gap-2"><button type="button" onClick={onClose} disabled={accepting} className="inline-flex h-10 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-4 text-xs font-bold text-[var(--fg)] disabled:opacity-60">Periksa lagi</button><button type="button" onClick={onConfirm} disabled={accepting} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 text-xs font-bold text-[var(--primary-foreground)] shadow-sm disabled:opacity-60">{accepting ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <ShieldCheck size={15} />}Setujui penawaran</button></div>}
    >
      <div className="space-y-3">
        <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/70 p-4">
          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--text-soft)]">{data.rfq.internal_reference || "RFQ"} · Putaran {round.round_number}</p>
          <h3 className="mt-1 text-sm font-extrabold leading-5">{data.rfq.title}</h3>
          <p className="mt-1 text-xs text-[var(--text-soft)]">Revisi diajukan oleh <strong className="text-[var(--fg)]">{proposer}</strong></p>
          <div className="mt-3 space-y-2 border-t border-[var(--border-soft)] pt-3 text-xs">
            <div className="flex justify-between gap-3"><span className="text-[var(--text-soft)]">Total negosiasi</span><strong>{formatNegotiationMoney(round.total_amount)}</strong></div>
            <div className="flex justify-between gap-3"><span className="text-[var(--text-soft)]">PPN {Number(round.ppn_rate || 0)}%</span><strong>{formatNegotiationMoney(round.ppn_amount)}</strong></div>
            <div className="flex items-center justify-between gap-3 border-t border-[var(--border-soft)] pt-2"><span className="inline-flex items-center gap-1.5 font-semibold"><CircleDollarSign size={14} />Grand total</span><strong className="text-base font-extrabold text-[var(--brand-primary)]">{formatNegotiationMoney(round.grand_total)}</strong></div>
            <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-[10px] text-[var(--text-soft)]"><span>Waktu pemenuhan: <strong className="text-[var(--fg)]">{round.duration_days} hari</strong></span><span>Berlaku sampai: <strong className="text-[var(--fg)]">{formatNegotiationDate(round.valid_until)}</strong></span></div>
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border-soft)]">
          <p className="border-b border-[var(--border-soft)] px-3.5 py-2 text-[10px] font-bold uppercase tracking-wide text-[var(--text-soft)]">Rincian item yang disepakati</p>
          <div className="max-h-44 divide-y divide-[var(--border-soft)] overflow-y-auto">{round.items.map((item, index) => <div key={item.rfq_item_id} className="flex items-center justify-between gap-3 px-3.5 py-2 text-[10px]"><div className="min-w-0"><p className="truncate font-semibold">{index + 1}. {item.item_name}</p><p className="mt-0.5 text-[var(--text-soft)]">{Number(item.quantity).toLocaleString("id-ID")} {item.unit_name} × {formatNegotiationMoney(item.unit_price)}</p></div><strong className="shrink-0">{formatNegotiationMoney(item.line_total)}</strong></div>)}</div>
        </div>
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-3.5 py-3 text-[11px] leading-5 text-[var(--text-soft)]">Setelah disetujui, revisi ini menjadi kesepakatan final untuk penawaran ini dan tidak dapat direvisi lagi. Pembuatan kontrak atau SPK dilakukan pada proses terpisah.</div>
      </div>
    </BaseModal>
  );
}
