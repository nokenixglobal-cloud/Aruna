//==============================================================================
//apps\web\shared\base-features\rfq-center\negosiasi\RFQNegotiationsListPage.tsx
//==============================================================================

"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, ArrowUpDown, Building2, CalendarClock, Image as ImageIcon, LoaderCircle, MessageCircle, RefreshCw, Search } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatusPill from "@/components/ui/common/StatusPill";
import type { RFQMode } from "../rfq-create/types/rfq.types";
import { useRFQNegotiationsList } from "./hooks/useRFQNegotiationsList";
import { formatNegotiationDate, formatNegotiationMoney } from "./utils/rfq-negotiation.utils";
import { fileHref } from "../rfq-marketplace/utils/rfq-marketplace.utils";

export default function RFQNegotiationsListPage({ mode, contextId }: { mode: RFQMode; contextId: string }) {
  const [search, setSearch] = useState("");
  const { items, loading, error, reload } = useRFQNegotiationsList(mode);
  const basePath = mode === "COMPANY" ? "/dashboard/rfq-center" : `/dashboard/${encodeURIComponent(contextId)}/rfq-center`;
  const visibleItems = items.filter((item) => `${item.title} ${item.internal_reference ?? ""} ${item.counterpart_name}`.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <main className="space-y-5 pb-10 text-[var(--fg)] sm:space-y-6">
      <PageHeader title="Negosiasi RFQ" subtitle="Pantau revisi penawaran dan buka kembali ruang negosiasi untuk setiap supplier." badge={`${mode === "COMPANY" ? "Company" : "Tenant"} · RFQ`} icon={<ArrowUpDown size={26} />} gradient className="!mb-0" />

      <GlassCard className="!rounded-2xl !p-4 sm:!p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="text-sm font-extrabold">Daftar percakapan & revisi</h2><p className="mt-0.5 text-[11px] text-[var(--text-soft)]">Menampilkan penawaran yang sudah memiliki aktivitas negosiasi atau chat.</p></div>
          <span className="rounded-full bg-[var(--brand-primary-soft)] px-3 py-1.5 text-[11px] font-bold text-[var(--brand-primary)]">{items.length} negosiasi</span>
        </div>
        <label className="mt-4 flex h-10 max-w-xl items-center gap-2.5 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/60 px-3 text-[var(--text-soft)] focus-within:border-[var(--brand-primary)]">
          <Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari judul, nomor RFQ, atau company/tenant..." className="min-w-0 flex-1 bg-transparent text-xs text-[var(--fg)] outline-none placeholder:text-[var(--text-soft)]" />
        </label>
      </GlassCard>

      {loading && <GlassCard className="grid min-h-48 place-items-center !rounded-3xl !p-8 text-sm text-[var(--text-soft)]"><span><LoaderCircle size={17} className="mr-2 inline animate-spin text-[var(--brand-primary)]" />Memuat aktivitas negosiasi...</span></GlassCard>}
      {error && !loading && <GlassCard className="!rounded-3xl !p-6 text-center"><p role="alert" className="text-sm font-semibold text-rose-600">{error}</p><button type="button" onClick={() => void reload()} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-xs font-bold text-[var(--primary-foreground)]"><RefreshCw size={14} />Coba lagi</button></GlassCard>}
      {!loading && !error && visibleItems.length === 0 && <GlassCard className="!rounded-3xl !p-8 text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><MessageCircle size={21} /></span><h2 className="mt-3 text-sm font-extrabold">{items.length ? "Negosiasi tidak ditemukan" : "Belum ada aktivitas negosiasi"}</h2><p className="mx-auto mt-1 max-w-lg text-xs leading-5 text-[var(--text-soft)]">{items.length ? "Coba kata kunci lain." : "Revisi penawaran dan percakapan RFQ akan muncul di sini setelah dimulai."}</p></GlassCard>}

      {!loading && !error && visibleItems.length > 0 && <div className="space-y-3">{visibleItems.map((item) => {
        const href = `${basePath}/negosiasi?rfqId=${encodeURIComponent(item.rfq_id)}&offerId=${encodeURIComponent(item.offer_id)}`;
        const status = item.latest_round_status;
        return <Link key={item.offer_id} href={href} className="group block">
          <GlassCard className="!rounded-2xl !p-3.5 transition duration-200 group-hover:-translate-y-0.5 group-hover:border-[var(--brand-primary)]/35 group-hover:shadow-lg sm:!p-4">
            <div className="flex items-stretch gap-4 sm:gap-5">
            <div className="relative min-h-[144px] w-[136px] shrink-0 overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] sm:min-h-[152px] sm:w-44">
              {item.cover_image_url ? <img src={fileHref(item.cover_image_url)} alt={item.cover_image_name || `Foto acuan ${item.title}`} className="absolute inset-0 h-full w-full object-cover" /> : <div className="grid h-full min-h-28 place-items-center bg-gradient-to-br from-violet-500/10 to-[var(--surface-soft)] text-violet-600"><ImageIcon size={22} /></div>}
            </div>
            <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><Building2 size={18} /></span>
                <div className="min-w-0"><p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--text-soft)]">{item.internal_reference || "RFQ"} · {item.is_owner ? "Penawaran masuk" : "Penawaran saya"}</p><h3 className="mt-1 truncate text-sm font-extrabold">{item.title}</h3><p className="mt-1 truncate text-xs text-[var(--text-soft)]">{item.is_owner ? "Supplier" : "Penyelenggara"}: <strong className="text-[var(--fg)]">{item.counterpart_name}</strong></p></div>
              </div>
              <ArrowUpRight size={17} className="shrink-0 text-[var(--text-soft)] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--brand-primary)]" />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-soft)] pt-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] text-[var(--text-soft)]">
                {item.round_count > 0 && <span className="inline-flex items-center gap-1.5"><ArrowUpDown size={12} />Putaran {item.round_count}{item.proposer_type ? ` · ${item.proposer_type === "OWNER" ? "Pembuat RFQ" : "Supplier"}` : ""}</span>}
                <span className="inline-flex items-center gap-1.5"><CalendarClock size={12} />{formatNegotiationDate(item.activity_at ?? item.latest_round_at, true)}</span>
                {item.conversation_id && <span className="inline-flex items-center gap-1.5"><MessageCircle size={12} />Chat tersedia</span>}
              </div>
              <div className="flex items-center gap-2.5">{item.latest_grand_total != null && <strong className="text-xs font-extrabold text-[var(--brand-primary)]">{formatNegotiationMoney(item.latest_grand_total)}</strong>}{status && <StatusPill color={status === "ACCEPTED" ? "emerald" : status === "DECLINED" ? "rose" : status === "SUPERSEDED" ? "gray" : "amber"} label={status === "ACCEPTED" ? "Disepakati" : status === "DECLINED" ? "Ditolak" : status === "SUPERSEDED" ? "Digantikan" : "Menunggu tanggapan"} size="xs" />}</div>
            </div>
            {item.latest_message && <p className="mt-3 line-clamp-2 rounded-xl bg-[var(--surface-soft)]/70 px-3 py-2 text-[10px] leading-4 text-[var(--text-soft)]">{item.latest_message}</p>}
            </div>
            </div>
          </GlassCard>
        </Link>;
      })}</div>}
    </main>
  );
}
