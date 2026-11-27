//========================================================================================
//apps\web\shared\base-features\rfq-center\rfq-management\components\RFQManagementList.tsx
//========================================================================================

import Link from "next/link";
import { ArrowRight, Banknote, Building2, CalendarClock, Eye, FileSearch, FileText, Globe2, Image as ImageIcon, Package, Pencil, Search, Send } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatusPill from "@/components/ui/common/StatusPill";
import type { ManagedRFQ } from "../types/rfq-management.types";
import { fileHref } from "../../rfq-marketplace/utils/rfq-marketplace.utils";

const money = (value: number | null) => value == null
  ? "Belum ditentukan"
  : new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);

type Props = {
  items: ManagedRFQ[];
  loading: boolean;
  publishingId: string | null;
  onPublish: (id: string) => void;
  previewHref: (id: string) => string;
  editHref: (id: string) => string;
  incomingOffersHref: (id: string) => string;
};

export default function RFQManagementList({ items, loading, publishingId, onPublish, previewHref, editHref, incomingOffersHref }: Props) {
  if (loading) return <GlassCard className="!rounded-3xl !p-8 text-center text-sm text-[var(--text-soft)]">Memuat daftar RFQ...</GlassCard>;
  if (!items.length) return <GlassCard className="!rounded-3xl !p-10 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[var(--surface-soft)] text-[var(--text-soft)]"><Search size={22} /></span><h3 className="mt-4 font-bold">RFQ tidak ditemukan</h3><p className="mt-1 text-sm text-[var(--text-soft)]">Coba ubah kata kunci atau filter status.</p></GlassCard>;

  return <section className="space-y-3" aria-label="Daftar RFQ">
    {items.map((rfq) => <GlassCard key={rfq.id} className="!rounded-3xl !p-3.5 sm:!p-4">
      <div className="flex items-stretch gap-3 sm:gap-4">
        <div className="relative min-h-[144px] w-[136px] shrink-0 overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] sm:min-h-[152px] sm:w-44">
          <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-[var(--brand-primary-soft)] to-[var(--surface-soft)] text-[var(--brand-primary)]"><ImageIcon size={24} /></div>
          {rfq.coverImageUrl && <img src={fileHref(rfq.coverImageUrl)} alt={rfq.coverImageName || `Foto acuan ${rfq.title}`} onError={(event) => { event.currentTarget.style.display = "none"; }} className="absolute inset-0 h-full w-full object-cover" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="mb-1.5 flex flex-wrap items-center gap-2"><span className="rounded-md bg-[var(--brand-primary-soft)] px-2 py-1 font-mono text-[11px] font-bold text-[var(--brand-primary)]">{rfq.code}</span><span className="text-[11px] text-[var(--text-soft)]">Diperbarui {rfq.updated}</span></div>
              <h3 className="line-clamp-1 text-base font-extrabold tracking-tight text-[var(--brand-primary)] sm:text-lg">{rfq.title}</h3>
              <p className="mt-1 line-clamp-2 text-[13px] leading-5 text-[var(--text-soft)]">{rfq.description || "Tidak ada deskripsi tambahan."}</p>
            </div>
            <StatusPill color={rfq.statusColor} label={rfq.statusLabel} size="sm" className="shrink-0" />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-[var(--text-soft)]">
            <span className="inline-flex items-center gap-1"><Package size={13} />{rfq.type}</span>
            <span className="inline-flex items-center gap-1"><Globe2 size={13} />{rfq.city}</span>
            <span className="inline-flex items-center gap-1"><FileText size={13} />{rfq.offers} penawaran masuk</span>
            <span className="inline-flex items-center gap-1"><CalendarClock size={13} />Tenggat {rfq.deadline}</span>
            {rfq.requestingUnitName && <span className="inline-flex items-center gap-1 font-semibold text-[var(--brand-primary)]"><Building2 size={13} />Unit kebutuhan: {rfq.requestingUnitName}</span>}
            <span className="inline-flex items-center gap-1 font-bold text-[var(--brand-primary)]"><Banknote size={13} />Estimasi budget {money(rfq.estimatedBudget)}</span>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-soft)] pt-2">
            <p className="text-[11px] text-[var(--text-soft)]">{rfq.status === "published" ? "Supplier dapat melihat RFQ ini di marketplace." : rfq.status === "draft" ? "Periksa detail RFQ sebelum dipublikasikan." : "Permintaan ini sudah ditutup."}</p>
            <div className="flex flex-wrap items-center gap-2">
              {rfq.offers > 0
                ? <Link href={incomingOffersHref(rfq.id)} className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-3 py-2 text-[11px] font-bold text-[var(--primary-foreground)] shadow-sm transition hover:brightness-110"><FileSearch size={14} />Lihat {rfq.offers} penawaran <ArrowRight size={13} /></Link>
                : <span className="text-[11px] font-medium text-[var(--text-soft)]">Belum ada penawaran masuk</span>}
              {rfq.status === "draft" && <>
                <Link href={previewHref(rfq.id)} className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3 py-2 text-[11px] font-bold text-[var(--fg)] transition hover:border-[var(--brand-primary)]/40 hover:text-[var(--brand-primary)]"><Eye size={14} />Pratinjau</Link>
                <Link href={editHref(rfq.id)} className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3 py-2 text-[11px] font-bold text-[var(--fg)] transition hover:border-[var(--brand-primary)]/40 hover:text-[var(--brand-primary)]"><Pencil size={14} />Edit</Link>
                <ActionButton variant="primary" size="sm" icon={<Send size={13} />} disabled={publishingId === rfq.id} loading={publishingId === rfq.id} onClick={() => onPublish(rfq.id)} className="!rounded-xl">Publikasikan</ActionButton>
              </>}
              {rfq.status !== "draft" && <Link href={previewHref(rfq.id)} className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3 py-2 text-[11px] font-bold text-[var(--fg)] transition hover:border-[var(--brand-primary)]/40 hover:text-[var(--brand-primary)]"><Eye size={14} />Detail</Link>}
            </div>
          </div>
        </div>
      </div>
    </GlassCard>)}
  </section>;
}
