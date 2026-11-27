//=======================================================================================
//apps\web\shared\base-features\rfq-center\penawaran\components\RFQOfferReferenceCard.tsx
//=======================================================================================

import { Building2, CalendarClock, ExternalLink, FileText, Image as ImageIcon, MapPin, Store, Wallet } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatusPill from "@/components/ui/common/StatusPill";
import type { RFQOfferRFQ } from "../types/rfq-offer.types";
import { formatRFQOfferDate, formatRFQOfferMoney, resolveRFQAttachmentUrl } from "../utils/rfq-offer.utils";
import { ownerLogoHref, unitLogoHref } from "../../rfq-marketplace/utils/rfq-marketplace.utils";

export default function RFQOfferReferenceCard({ rfq, technicalSpecification, onTechnicalSpecificationChange }: { rfq: RFQOfferRFQ; technicalSpecification: string; onTechnicalSpecificationChange: (value: string) => void }) {
  const images = (rfq.attachments ?? []).filter((file: any) => file.file_kind === "image" && !file.rfq_item_id);
  const documents = (rfq.attachments ?? []).filter((file: any) => file.file_kind !== "image" && !file.rfq_item_id);
  const location = [rfq.city_name, rfq.province_name].filter(Boolean).join(", ");
  const ownerLogoUrl = ownerLogoHref(rfq.owner_logo_url, rfq.owner_type);

  return (
    <div className="space-y-4">
      <GlassCard className="!overflow-hidden !rounded-3xl !p-0">
        <div className="bg-gradient-to-br from-[var(--brand-primary-soft)]/75 via-[var(--card)] to-[var(--surface-soft)] p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2"><StatusPill color="blue" label="Acuan RFQ" size="xs" /><span className="rounded-lg border border-[var(--border-soft)] bg-[var(--card)]/75 px-2.5 py-1 font-mono text-[11px] font-bold text-[var(--text-soft)]">{rfq.internal_reference}</span><StatusPill color="gray" label={rfq.procurement_type === "both" ? "Barang & Jasa" : rfq.procurement_type === "jasa" ? "Jasa" : "Barang"} size="xs" /></div>
          <div className="mt-3 flex min-w-0 items-center gap-2.5" aria-label="Tenant atau Company pembuat RFQ">
              <span className="relative grid h-9 w-9 shrink-0 place-items-center text-[var(--brand-primary)]">
              {ownerLogoUrl && <img src={ownerLogoUrl} alt="" onError={(event) => { event.currentTarget.style.display = "none"; event.currentTarget.nextElementSibling?.classList.remove("hidden"); }} className="absolute inset-0 h-full w-full object-contain" />}
              <span className={ownerLogoUrl ? "hidden" : "grid"}>{rfq.owner_type === "TENANT" ? <Store size={19} /> : <Building2 size={19} />}</span>
            </span>
            <span className="min-w-0 truncate text-sm font-bold text-[var(--fg)]" title={rfq.owner_name || ""}>{String(rfq.owner_name ?? "").trim() || "Nama Tenant/Company tidak tersedia"}</span>
          </div>
          {rfq.requesting_unit_name && <div className="mt-1.5 flex min-w-0 items-center gap-2 pl-1" aria-label="Unit usaha pembuat RFQ">
            <span className="text-[10px] font-semibold text-[var(--text-soft)]">Unit Usaha</span>
            <span className="relative grid h-7 w-7 shrink-0 place-items-center text-[var(--brand-primary)]">
              {rfq.requesting_unit_logo && <img src={unitLogoHref(rfq.requesting_unit_logo)} alt="" onError={(event) => { event.currentTarget.style.display = "none"; event.currentTarget.nextElementSibling?.classList.remove("hidden"); }} className="absolute inset-0 h-full w-full object-contain" />}
              <span className={rfq.requesting_unit_logo ? "hidden" : "grid"}><Building2 size={14} /></span>
            </span>
            <span className="min-w-0 truncate text-xs font-bold text-[var(--brand-primary)]" title={rfq.requesting_unit_name}>{rfq.requesting_unit_name}</span>
          </div>}
          <h2 className="mt-2 text-xl font-extrabold tracking-tight sm:text-2xl">{rfq.title}</h2>
          <p className="mt-2 max-w-4xl whitespace-pre-line text-sm leading-6 text-[var(--text-soft)]">{rfq.scope}</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Anggaran indikatif", value: formatRFQOfferMoney(rfq.estimated_budget), icon: Wallet },
              { label: "Batas penawaran", value: formatRFQOfferDate(rfq.submission_deadline), icon: CalendarClock },
              { label: "Jangka waktu", value: `${rfq.duration_days ?? "—"} hari`, icon: CalendarClock },
              { label: "Lokasi kebutuhan", value: location || "Indonesia", icon: MapPin },
            ].map(({ label, value, icon: Icon }) => <div key={label} className="flex min-w-0 items-center gap-2.5 rounded-xl border border-[var(--border-soft)] bg-[var(--card)]/75 p-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><Icon size={15} /></span><span className="min-w-0"><span className="block text-[10px] font-medium text-[var(--text-soft)]">{label}</span><span className="block truncate text-xs font-bold">{value}</span></span></div>)}
          </div>
        </div>
      </GlassCard>

      <GlassCard className="!overflow-hidden !rounded-3xl !p-0">
        <div className="p-5 sm:p-6">
          <div className="mb-0 flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><FileText size={18} /></span>
            <div className="min-w-0 flex-1">
              <h3 className="text-xl font-bold tracking-tight text-[var(--fg)]">Spesifikasi Teknis Penawaran</h3>
              <p className="text-sm leading-6 text-[var(--text-soft)]">Sesuaikan spesifikasi dari RFQ dengan spesifikasi yang Anda tawarkan.</p>
            </div>
          </div>
          <textarea id="rfq-offer-technical-specification" aria-label="Spesifikasi teknis penawaran" value={technicalSpecification} onChange={(event) => onTechnicalSpecificationChange(event.target.value)} rows={Math.min(8, Math.max(3, technicalSpecification.split("\n").length))} maxLength={10000} placeholder="Belum ada spesifikasi dari RFQ. Isi spesifikasi yang Anda tawarkan." className="mt-2 w-full resize-y rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 px-3 py-2.5 text-xs leading-5 text-[var(--fg)] outline-none transition focus:border-[var(--brand-primary)]/50 focus:ring-2 focus:ring-[var(--brand-primary)]/10" />
        </div>
      </GlassCard>

      {(images.length > 0 || documents.length > 0) && <div className="grid items-stretch gap-4 lg:grid-cols-2">
        {images.length > 0 && <GlassCard className={`!rounded-3xl !p-4 sm:!p-5 ${documents.length === 0 ? "lg:col-span-2" : ""}`}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><ImageIcon size={17} /></span><div className="min-w-0"><h3 className="text-sm font-extrabold">Foto referensi</h3><p className="text-[11px] text-[var(--text-soft)]">Gambar kebutuhan dari pembuat RFQ</p></div></div>
            <span className="shrink-0 rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--text-soft)]">{images.length} foto</span>
          </div>
          <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2 [scrollbar-width:thin]">
            {images.map((file: any, index: number) => <a key={file.id} href={resolveRFQAttachmentUrl(file.file_url)} target="_blank" rel="noreferrer" title={file.original_name || `Foto referensi ${index + 1}`} className="group w-36 shrink-0 overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] transition hover:-translate-y-0.5 hover:border-[var(--brand-primary)]/40 hover:shadow-md sm:w-40">
              <div className="relative h-24 overflow-hidden sm:h-28"><img src={resolveRFQAttachmentUrl(file.file_url)} alt={file.original_name || `Foto referensi ${index + 1}`} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" /><span className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-lg bg-black/45 text-white backdrop-blur-sm"><ExternalLink size={13} /></span></div>
              <p className="truncate px-2.5 py-2 text-[10px] font-semibold text-[var(--text-soft)]">{file.original_name || `Foto ${index + 1}`}</p>
            </a>)}
          </div>
        </GlassCard>}

        {documents.length > 0 && <GlassCard className={`!rounded-3xl !p-4 sm:!p-5 ${images.length === 0 ? "lg:col-span-2" : ""}`}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sky-500/10 text-sky-600"><FileText size={17} /></span><div className="min-w-0"><h3 className="text-sm font-extrabold">Dokumen acuan</h3><p className="text-[11px] text-[var(--text-soft)]">Berkas pendukung dari pembuat RFQ</p></div></div>
            <span className="shrink-0 rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--text-soft)]">{documents.length} file</span>
          </div>
          <div className="max-h-[190px] space-y-2 overflow-y-auto pr-1 [scrollbar-width:thin]">
            {documents.map((file: any) => <a key={file.id} href={resolveRFQAttachmentUrl(file.file_url)} target="_blank" rel="noreferrer" className="group flex min-w-0 items-center gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/50 p-2.5 transition hover:border-[var(--brand-primary)]/35 hover:bg-[var(--brand-primary-soft)]/25">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[var(--card)] text-[var(--brand-primary)] shadow-sm"><FileText size={16} /></span>
              <span className="min-w-0 flex-1"><span className="block truncate text-xs font-bold" title={file.original_name}>{file.original_name || "Dokumen RFQ"}</span><span className="mt-0.5 block text-[10px] text-[var(--text-soft)]">Buka dokumen acuan</span></span>
              <ExternalLink size={14} className="shrink-0 text-[var(--text-soft)] transition group-hover:text-[var(--brand-primary)]" />
            </a>)}
          </div>
        </GlassCard>}
      </div>}
    </div>
  );
}
