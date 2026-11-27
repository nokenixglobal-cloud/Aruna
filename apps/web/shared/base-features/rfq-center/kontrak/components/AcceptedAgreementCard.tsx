//=====================================================================================
//apps\web\shared\base-features\rfq-center\kontrak\components\AcceptedAgreementCard.tsx
//=====================================================================================

"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowDownToLine, ArrowUpRight, BadgeCheck, Building2, CalendarCheck2, FileText, Image as ImageIcon, LoaderCircle } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatusPill from "@/components/ui/common/StatusPill";
import type { RFQAcceptedAgreement } from "../types/rfq-contract.types";
import { formatNegotiationDate, formatNegotiationMoney } from "../../negosiasi/utils/rfq-negotiation.utils";
import { downloadRFQContractPdf } from "../services/rfq-contract.service";
import { fileHref } from "../../rfq-marketplace/utils/rfq-marketplace.utils";

export default function AcceptedAgreementCard({ agreement, href }: { agreement: RFQAcceptedAgreement; href: string }) {
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  const download = async () => {
    setDownloading(true);
    setDownloadError("");
    try {
      await downloadRFQContractPdf(agreement.rfq_id, agreement.offer_id, agreement.internal_reference);
    } catch (error: any) {
      const message = error?.response?.data?.message ?? error?.message;
      setDownloadError(Array.isArray(message) ? message.join(" ") : message || "SPK gagal diunduh. Coba lagi.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <GlassCard className="!rounded-3xl !p-3.5 transition hover:border-emerald-500/30 hover:shadow-lg sm:!p-4">
      <div className="flex items-stretch gap-4 sm:gap-5">
      <div className="relative min-h-[144px] w-[136px] shrink-0 overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] sm:min-h-[152px] sm:w-44">
        {agreement.cover_image_url ? <img src={fileHref(agreement.cover_image_url)} alt={agreement.cover_image_name || `Foto acuan ${agreement.title}`} className="absolute inset-0 h-full w-full object-cover" /> : <div className="grid h-full min-h-28 place-items-center bg-gradient-to-br from-emerald-500/10 to-[var(--surface-soft)] text-emerald-700"><ImageIcon size={22} /></div>}
      </div>
      <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-700"><FileText size={20} /></span>
          <div className="min-w-0"><p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[var(--text-soft)]">{agreement.internal_reference || "RFQ"} · Kesepakatan final</p><h2 className="mt-1 line-clamp-2 text-sm font-extrabold sm:text-base">{agreement.title}</h2></div>
        </div>
        <StatusPill color="emerald" label="Disepakati" icon={<BadgeCheck size={12} />} size="xs" />
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/55 p-3"><p className="flex items-center gap-1.5 text-[10px] text-[var(--text-soft)]"><Building2 size={12} />{agreement.is_owner ? "Supplier" : "Penyelenggara"}</p><p className="mt-1 truncate text-xs font-bold">{agreement.counterpart_name}</p></div>
        <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/55 p-3"><p className="text-[10px] text-[var(--text-soft)]">Nilai disepakati</p><p className="mt-1 truncate text-xs font-extrabold text-[var(--brand-primary)]">{formatNegotiationMoney(agreement.latest_grand_total)}</p></div>
        <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/55 p-3"><p className="flex items-center gap-1.5 text-[10px] text-[var(--text-soft)]"><CalendarCheck2 size={12} />Disetujui</p><p className="mt-1 truncate text-xs font-bold">{agreement.latest_accepted_at ? formatNegotiationDate(agreement.latest_accepted_at) : "Waktu belum tercatat"}</p></div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-soft)] pt-3">
        <p className="text-[10px] leading-4 text-[var(--text-soft)]">Kesepakatan sudah final dan siap ditindaklanjuti ke dokumen kontrak/SPK.</p>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => void download()} disabled={downloading} className="inline-flex h-9 items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3.5 text-[10px] font-bold transition hover:border-emerald-500/40 disabled:opacity-60">
            {downloading ? <LoaderCircle size={14} className="animate-spin" /> : <ArrowDownToLine size={14} />}
            {downloading ? "Menyiapkan PDF..." : "Unduh SPK PDF"}
          </button>
          <Link href={href} className="inline-flex h-9 items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-3.5 text-[10px] font-bold text-[var(--primary-foreground)] transition hover:brightness-110">Lihat kesepakatan <ArrowUpRight size={14} /></Link>
        </div>
      </div>
      {downloadError && <p role="alert" className="mt-2 text-right text-[10px] font-medium text-rose-600">{downloadError}</p>}
      </div>
      </div>
    </GlassCard>
  );
}
