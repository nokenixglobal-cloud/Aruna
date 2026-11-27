import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, CalendarClock, FileSearch, Globe2, Image as ImageIcon, Package, Search } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatusPill from "@/components/ui/common/StatusPill";
import type { IncomingOffersInboxItem } from "../types/incoming-offers-inbox.types";
import { fileHref } from "../../rfq-marketplace/utils/rfq-marketplace.utils";

export default function IncomingOffersInboxList({ items, basePath, query }: { items: IncomingOffersInboxItem[]; basePath: string; query: string }) {
  if (!items.length) return <GlassCard className="!rounded-3xl !p-10 text-center">
    <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><Search size={22}/></span>
    <h2 className="mt-4 font-bold">{query ? "RFQ tidak ditemukan" : "Belum ada penawaran masuk"}</h2>
    <p className="mx-auto mt-1 max-w-lg text-sm leading-6 text-[var(--text-soft)]">{query ? "Coba kata kunci lain, seperti nomor RFQ, judul, atau lokasi." : "RFQ yang menerima respons supplier akan muncul di sini agar mudah ditinjau."}</p>
  </GlassCard>;

  return <section aria-label="RFQ dengan penawaran masuk" className="space-y-3">
    {items.map((rfq) => <GlassCard key={rfq.id} className="!rounded-3xl !p-3.5 sm:!p-4">
      <div className="flex items-stretch gap-3 sm:gap-4">
        <div className="relative min-h-[144px] w-[136px] shrink-0 overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] sm:min-h-[152px] sm:w-44">
          {rfq.coverImageUrl ? <img src={fileHref(rfq.coverImageUrl)} alt={rfq.coverImageName || `Foto acuan ${rfq.title}`} className="absolute inset-0 h-full w-full object-cover" /> : <div className="grid h-full min-h-28 place-items-center bg-gradient-to-br from-[var(--brand-primary-soft)] to-[var(--surface-soft)] text-[var(--brand-primary)]"><ImageIcon size={22}/></div>}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="mb-1.5 flex flex-wrap items-center gap-2"><span className="rounded-md bg-[var(--brand-primary-soft)] px-2 py-1 font-mono text-[10px] font-bold text-[var(--brand-primary)]">{rfq.code}</span><span className="text-[11px] text-[var(--text-soft)]">Diperbarui {rfq.updated}</span></div>
              <h2 className="text-base font-extrabold tracking-tight sm:text-lg">{rfq.title}</h2>
              <p className="mt-1 line-clamp-2 text-sm leading-6 text-[var(--text-soft)]">{rfq.description || "Tidak ada deskripsi tambahan."}</p>
            </div>
            <StatusPill color={rfq.statusColor} label={rfq.statusLabel} size="sm" className="self-start" />
          </div>
          <div className="mt-3 grid gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-3 sm:grid-cols-2 xl:grid-cols-4">
            <Meta icon={<Package size={15}/>} label="Jenis & metode" value={rfq.type}/>
            <Meta icon={<Globe2 size={15}/>} label="Lokasi" value={rfq.city}/>
            <Meta icon={<FileSearch size={15}/>} label="Respons supplier" value={`${rfq.offers} penawaran masuk`} highlight/>
            <Meta icon={<CalendarClock size={15}/>} label="Batas penawaran" value={rfq.deadline}/>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-soft)] pt-3">
            <p className="text-xs text-[var(--text-soft)]">{rfq.status === "published" ? "RFQ masih menerima penawaran supplier." : "RFQ telah ditutup; penawaran yang masuk tetap dapat ditinjau."}</p>
            <Link href={`${basePath}/penawaran-masuk/${encodeURIComponent(rfq.id)}`} className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-3.5 py-2.5 text-xs font-bold text-[var(--primary-foreground)] shadow-sm transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/35"><FileSearch size={14}/>Tinjau {rfq.offers} penawaran<ArrowRight size={14}/></Link>
          </div>
        </div>
      </div>
    </GlassCard>)}
  </section>;
}

function Meta({ icon, label, value, highlight = false }: { icon: ReactNode; label: string; value: string; highlight?: boolean }) {
  return <div className="flex min-w-0 items-center gap-2.5"><span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${highlight ? "bg-emerald-500/10 text-emerald-700" : "bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"}`}>{icon}</span><div className="min-w-0"><p className="text-[10px] font-medium text-[var(--text-soft)]">{label}</p><p className={`truncate text-xs font-bold ${highlight ? "text-emerald-700" : "text-[var(--fg)]"}`}>{value}</p></div></div>;
}
