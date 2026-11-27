//================================================================================
//apps\web\shared\base-features\rfq-center\rfq-marketplace\components\PublicRFQDetail.tsx
//================================================================================

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { AlertCircle, ArrowDown, ArrowLeft, ArrowUp, Bookmark, Building2, CalendarClock, ClipboardList, Download, FileText, ImagePlus, LoaderCircle, MapPin, Package, Paperclip, ShieldCheck, Store, Wallet } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import PageHeader from "@/components/ui/common/PageHeader";
import ProcessStepper, { type ProcessStep } from "@/components/ui/common/ProcessStepper";
import StatusPill from "@/components/ui/common/StatusPill";
import FormSection from "@/components/ui/forms/FormSection";
import ActionButton from "@/components/ui/buttons/ActionButton";
import { usePublicRFQDetail } from "../hooks/usePublicRFQDetail";
import { dateLabel, fileHref, hasRFQModeAccess, moneyLabel, ownerLogoHref, unitLogoHref } from "../utils/rfq-marketplace.utils";

export default function PublicRFQDetail() {
  const params = useParams<{ id: string }>();
  const id = String(params?.id ?? "");
  const { rfq, bidderUser, followedModes, followBusy, followError, loading, error, accessDenied, toggleFollow } = usePublicRFQDetail(id);

  if (loading) return <GlassCard className="!rounded-3xl !p-8 text-center text-sm text-[var(--text-soft)]">Memuat detail RFQ...</GlassCard>;
  if (accessDenied) return <GlassCard className="!rounded-3xl !p-8 text-center"><ShieldCheck size={24} className="mx-auto text-amber-600" /><h2 className="mt-3 font-bold">RFQ Center khusus Company dan Tenant</h2><p className="mt-1 text-sm text-[var(--text-soft)]">Akses detail RFQ tersedia untuk pemilik Company dan akun Seller Tenant yang memiliki role aktif.</p><Link href="/products" className="mt-4 inline-flex text-sm font-bold text-[var(--brand-primary)]">Kembali ke Produk</Link></GlassCard>;
  if (error || !rfq) return <GlassCard className="!rounded-3xl !p-8 text-center"><AlertCircle size={24} className="mx-auto text-amber-600" /><h2 className="mt-3 font-bold">RFQ tidak dapat dibuka</h2><p className="mt-1 text-sm text-[var(--text-soft)]">{error || "RFQ tidak ditemukan."}</p><Link href="/rfq-center" className="mt-4 inline-flex text-sm font-bold text-[var(--brand-primary)]">Kembali ke daftar RFQ</Link></GlassCard>;

  const kind = rfq.procurement_type === "both" ? "Barang & jasa" : rfq.procurement_type === "jasa" ? "Jasa" : "Barang";
  const method = rfq.procurement_method === "tender" ? "Tender" : "Negosiasi";
  const hasExecution = Boolean(rfq.execution_status);
  const executionComplete = rfq.execution_status === "COMPLETED";
  const executionSteps = buildExecutionSteps(rfq);
  const location = [rfq.address_line, rfq.village_name, rfq.district_name, rfq.city_name, rfq.province_name, rfq.postal_code].filter(Boolean).join(", ");
  const images = Array.isArray(rfq.attachments) ? rfq.attachments.filter((file: any) => file.file_kind === "image" && !file.rfq_item_id) : [];
  const documents = Array.isArray(rfq.attachments) ? rfq.attachments.filter((file: any) => file.file_kind !== "image" && !file.rfq_item_id) : [];
  const bidderDestinations = [
    ...(hasRFQModeAccess(bidderUser, "COMPANY") ? [{ key: "COMPANY", label: bidderUser?.company?.company_name || "Company", href: `/dashboard/rfq-center/penawaran/${id}`, icon: <Building2 size={15} /> }] : []),
    ...(hasRFQModeAccess(bidderUser, "TENANT") ? [{ key: "TENANT", label: bidderUser?.tenant?.name || "Tenant", href: `/dashboard/${encodeURIComponent(String(bidderUser?.tenant_id || bidderUser?.tenant?.id))}/rfq-center/penawaran/${id}`, icon: <Store size={15} /> }] : []),
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title={rfq.title}
        subtitle={hasExecution ? (executionComplete ? "Pekerjaan telah selesai. Lihat pelaksana, nilai SPK, dan riwayat tahap pekerjaan." : "Pantau tahap pekerjaan dan kesepakatan yang sedang berjalan.") : "Tinjau kebutuhan, lokasi, jadwal, dan ketentuan sebelum mengikuti RFQ."}
        badge={hasExecution ? `${executionComplete ? "Pekerjaan selesai" : "Dalam pelaksanaan"} · ${rfq.internal_reference}` : `${rfq.rfq_type === "tertutup" ? "Undangan RFQ tertutup" : "RFQ terbuka"} · ${rfq.internal_reference}`}
        icon={<FileText size={27} strokeWidth={2} />}
        gradient
        className="!mb-0"
        actions={<Link href="/rfq-center"><ActionButton variant="outline" icon={<ArrowLeft size={16} />} className="!rounded-xl">Kembali</ActionButton></Link>}
      />
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Ringkasan kebutuhan RFQ">
        <SummaryCard icon={Package} label="Jenis pengadaan" value={kind} accent="primary" description="Kategori kebutuhan RFQ" />
        {hasExecution ? <>
          <SummaryCard icon={ClipboardList} label="Status pekerjaan" value={executionComplete ? "Selesai" : "Sedang berjalan"} accent={executionComplete ? "emerald" : "blue"} description={executionComplete ? `Selesai ${dateLabel(rfq.execution_completed_at)}` : `${Number(rfq.execution_progress_percent ?? 0).toLocaleString("id-ID", { maximumFractionDigits: 2 })}% progres keseluruhan`} />
          <SummaryCard icon={Store} label="Pelaksana" value={String(rfq.executor_name || "Penyedia")} accent="blue" description={rfq.executor_type === "COMPANY" ? "Company pemenang RFQ" : "Tenant pelaksana pekerjaan"} />
          <SummaryCard icon={Wallet} label="Nilai SPK terkini" value={moneyLabel(rfq.execution_grand_total)} accent="emerald" description="Termasuk perubahan addendum yang disetujui" />
        </> : <>
          <SummaryCard icon={ClipboardList} label="Metode pengadaan" value={method} accent="blue" description="Cara pemilihan supplier" />
          <SummaryCard icon={CalendarClock} label="Batas penawaran" value={dateLabel(rfq.submission_deadline)} accent="amber" description="Tenggat pengiriman penawaran" />
          <SummaryCard icon={Wallet} label="Anggaran indikatif" value={moneyLabel(rfq.estimated_budget)} accent="emerald" description="Perkiraan nilai pengadaan" />
        </>}
      </section>

      {hasExecution && <div className="space-y-4">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,.7fr)]">
          <ProcessStepper
            title="Progres pekerjaan"
            description="Status tahap diperbarui dari laporan dan persetujuan pelaksanaan."
            steps={executionSteps}
            orientation="auto"
          />
          <GlassCard className="!rounded-3xl !p-5 sm:!p-6">
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
                {rfq.executor_logo_url ? <img src={ownerLogoHref(rfq.executor_logo_url, rfq.executor_type)} alt="" className="h-full w-full object-cover" /> : rfq.executor_type === "COMPANY" ? <Building2 size={19} /> : <Store size={19} />}
              </span>
              <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-soft)]">Pelaksana terpilih</p><h2 className="mt-1 truncate text-base font-extrabold text-[var(--fg)]">{rfq.executor_name || "Penyedia"}</h2><p className="mt-1 text-xs text-[var(--text-soft)]">{rfq.executor_type === "COMPANY" ? "Company" : "Tenant"} · SPK {rfq.execution_spk_number}</p></div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--border-soft)] pt-4">
              <div><p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-soft)]">Nilai SPK terkini</p><p className="mt-1 text-sm font-extrabold text-[var(--brand-primary)]">{moneyLabel(rfq.execution_grand_total)}</p></div>
              <div><p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-soft)]">Tanggal SPK</p><p className="mt-1 text-sm font-bold text-[var(--fg)]">{dateLabel(rfq.execution_spk_date)}</p></div>
              <div><p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-soft)]">Mulai pekerjaan</p><p className="mt-1 text-sm font-bold text-[var(--fg)]">{dateLabel(rfq.execution_start_date)}</p></div>
              <div><p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-soft)]">{executionComplete ? "Tanggal selesai" : "Target selesai"}</p><p className="mt-1 text-sm font-bold text-[var(--fg)]">{dateLabel(executionComplete ? rfq.execution_completed_at : rfq.execution_target_end_date)}</p></div>
            </div>
          </GlassCard>
        </div>
      </div>}
      <GlassCard className="!rounded-3xl !p-4 sm:!p-6"><FormSection title="Lampiran & penyelenggara" subtitle="Identitas Company/Tenant serta foto dan dokumen acuan dari pembuat RFQ." icon={Paperclip} iconVariant="primary" variant="bold" divider={false} className="!space-y-1">
        <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/55 p-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--card)] text-[var(--brand-primary)]">{rfq.owner_logo_url ? <img src={ownerLogoHref(rfq.owner_logo_url, rfq.owner_type)} alt="" className="h-full w-full object-cover" /> : rfq.owner_type === "TENANT" ? <Store size={18} /> : <Building2 size={18} />}</span>
          <span className="min-w-0 flex-1"><span className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">Dipublikasikan oleh</span><span className="block truncate text-sm font-bold">{rfq.owner_name || "Penyelenggara RFQ"}</span>{rfq.requesting_unit_name && <span className="mt-1 flex min-w-0 items-center gap-2 text-xs text-[var(--text-soft)]"><span className="grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-lg border border-[var(--border-soft)] bg-[var(--card)] text-[var(--brand-primary)]">{rfq.requesting_unit_logo ? <img src={unitLogoHref(rfq.requesting_unit_logo)} alt="" className="h-full w-full object-cover" /> : <Building2 size={14} />}</span><span className="min-w-0"><span className="block text-[10px] text-[var(--text-soft)]">Unit usaha pemilik kebutuhan</span><strong className="block truncate font-bold text-[var(--brand-primary)]">{rfq.requesting_unit_name}</strong></span></span>}</span>
          <StatusPill color="gray" label={rfq.owner_type === "TENANT" ? "Tenant" : "Company"} size="xs" className="ml-auto shrink-0" />
        </div>
        {(images.length > 0 || documents.length > 0) && <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {images.length > 0 && <section className="min-w-0 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/40 p-4"><div className="mb-3 flex items-center justify-between gap-3"><div className="flex items-center gap-2 text-sm font-semibold text-[var(--fg)]"><ImagePlus size={17} className="text-[var(--brand-primary)]" />Foto referensi</div><StatusPill color="gray" label={`${images.length} foto`} size="xs" /></div><p className="mb-3 text-xs text-[var(--text-soft)]">Gambar untuk memperjelas kebutuhan RFQ.</p><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{images.map((file: any) => <a key={file.id} href={fileHref(file.file_url)} target="_blank" rel="noreferrer" title={file.original_name || "Foto referensi RFQ"} className="group min-w-0 overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--card)] transition hover:border-[var(--brand-primary)]/50 hover:shadow-sm"><div className="aspect-[3/2] overflow-hidden bg-[var(--surface-soft)]"><img src={fileHref(file.file_url)} alt={file.original_name || "Foto referensi RFQ"} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" /></div><p className="truncate px-2 py-2 text-[10px] font-semibold text-[var(--text-soft)]">{file.original_name || "Foto referensi"}</p></a>)}</div></section>}
          {documents.length > 0 && <section className="min-w-0 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/40 p-4"><div className="mb-3 flex items-center justify-between gap-3"><div className="flex items-center gap-2 text-sm font-semibold text-[var(--fg)]"><FileText size={17} className="text-[var(--brand-primary)]" />Dokumen acuan</div><StatusPill color="gray" label={`${documents.length} dokumen`} size="xs" /></div><p className="mb-3 text-xs text-[var(--text-soft)]">Berkas teknis dan dokumen pendukung RFQ.</p><div className="space-y-2">{documents.map((file: any) => <a key={file.id} href={fileHref(file.file_url)} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] p-3 transition hover:border-[var(--brand-primary)]/40"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><FileText size={16} /></span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold">{file.original_name || "Dokumen RFQ"}</span><span className="mt-0.5 block text-[10px] text-[var(--text-soft)]">Buka dokumen</span></span><Download size={15} className="shrink-0 text-[var(--text-soft)]" /></a>)}</div></section>}
        </div>}
      </FormSection></GlassCard>

      <GlassCard className="!rounded-3xl !p-5 sm:!p-6">
        <FormSection title="Ruang lingkup & spesifikasi teknis" subtitle="Uraian kebutuhan dan persyaratan teknis untuk menyiapkan penawaran." icon={ClipboardList} iconVariant="primary" variant="bold" divider={false} className="!space-y-1">
          <div className="space-y-4">
            <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/40 p-4 sm:p-5">
              <h3 className="text-xs font-extrabold text-[var(--fg)]">Ruang lingkup pekerjaan</h3>
              <ExpandableCopy text={String(rfq.scope ?? "").trim() || "Pembuat RFQ belum menambahkan uraian ruang lingkup."} />
            </section>
            <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/40 p-4 sm:p-5">
              <h3 className="text-xs font-extrabold text-[var(--fg)]">Spesifikasi teknis</h3>
              <ExpandableCopy text={String(rfq.technical_specification ?? "").trim() || "Tidak ada spesifikasi teknis tambahan."} />
            </section>
          </div>
        </FormSection>
      </GlassCard>

      <GlassCard className="!rounded-3xl !p-5 sm:!p-6">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><MapPin size={19} /></span><div><h3 className="font-extrabold">Lokasi dan jadwal kebutuhan</h3><p className="text-xs text-[var(--text-soft)]">Rencana pemenuhan RFQ dari pemilik kebutuhan</p></div></div>
        <div className="mt-5 grid gap-3 md:grid-cols-3"><div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-4 md:col-span-2"><p className="text-xs text-[var(--text-soft)]">Lokasi pengiriman / pekerjaan</p><p className="mt-1 text-sm font-semibold">{location || "Lokasi belum dicantumkan"}</p></div><div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-4"><p className="text-xs text-[var(--text-soft)]">Jangka waktu pemenuhan</p><p className="mt-1 text-sm font-semibold">{rfq.duration_days} hari</p></div></div>
      </GlassCard>

      {Array.isArray(rfq.items) && rfq.items.length > 0 && <GlassCard className="!rounded-3xl !p-5 sm:!p-6"><div className="mb-4 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-500/10 text-violet-600"><Package size={19} /></span><div><h3 className="font-extrabold">Rincian kebutuhan</h3><p className="text-xs text-[var(--text-soft)]">{rfq.items.length} item · {kind}</p></div></div><div className="space-y-2">{rfq.items.map((item: any, index: number) => {
        const itemImage = item.item_type === "barang"
          ? rfq.attachments?.find((file: any) => file.file_kind === "image" && String(file.rfq_item_id) === String(item.id))
            ?? (item.product_image_url ? { file_url: item.product_image_url, original_name: `Foto ${item.name}` } : null)
          : null;
        return <div key={item.id ?? index} className="grid gap-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/35 p-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center"><div className="flex min-w-0 items-center gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--brand-primary-soft)] text-xs font-extrabold text-[var(--brand-primary)]">{index + 1}</span>{itemImage && <a href={fileHref(itemImage.file_url)} target="_blank" rel="noreferrer" className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--card)]" aria-label={`Lihat foto ${item.name}`}><img src={fileHref(itemImage.file_url)} alt={itemImage.original_name || item.name} className="h-full w-full object-cover" /></a>}<div className="min-w-0"><p className="text-sm font-bold">{item.name}</p><p className="mt-0.5 text-xs text-[var(--text-soft)]">{item.item_type === "jasa" ? "Pekerjaan / jasa" : "Barang"}{item.brand_name ? ` · ${item.brand_name}` : ""}</p></div></div><p className="text-sm font-semibold sm:text-right">{Number(item.quantity).toLocaleString("id-ID")} {item.unit_name}</p>{item.estimated_price != null && <p className="text-xs text-[var(--text-soft)] sm:text-right">Estimasi {moneyLabel(item.estimated_price)}</p>}</div>;
      })}</div></GlassCard>}

      {!hasExecution && <StickyActionCard className="mt-6" contentClassName="space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><ShieldCheck size={19} /></span>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[var(--fg)]">Privasi proses penawaran</h3>
              <p className="mt-1 max-w-2xl text-xs leading-5 text-[var(--text-soft)]">{rfq.rfq_type === "tertutup" ? "RFQ ini dibagikan khusus kepada akun yang diundang. " : "RFQ ini terbuka untuk akun Company dan Tenant yang memenuhi akses. "}Penawaran Anda hanya dapat dilihat pemilik RFQ; nilai supplier lain tetap dirahasiakan.</p>
              <p className="mt-1.5 text-[11px] font-semibold text-[var(--text-soft)]">Pilih identitas yang akan digunakan untuk mengikuti RFQ.</p>
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-2 lg:items-end">
            {bidderDestinations.map((destination) => <div key={destination.key} className="flex flex-wrap items-center gap-2">
              <StatusPill color="gray" label={destination.label} size="xs" />
              <button type="button" onClick={() => void toggleFollow(destination.key as "COMPANY" | "TENANT")} disabled={followBusy === destination.key} className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${followedModes[destination.key] ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-700" : "border-[var(--border-soft)] bg-[var(--card)] text-[var(--text-soft)] hover:border-[var(--brand-primary)]/40 hover:text-[var(--brand-primary)]"}`} title={followedModes[destination.key] ? "Hapus dari daftar RFQ diikuti" : "Simpan RFQ ke daftar yang diikuti"}>
                {followBusy === destination.key ? <LoaderCircle size={15} className="animate-spin" /> : <Bookmark size={15} className={followedModes[destination.key] ? "fill-current" : ""} />}
                {followedModes[destination.key] ? "Mengikuti RFQ" : "Ikuti RFQ"}
              </button>
              {followedModes[destination.key] ? <Link href={destination.href}><ActionButton variant="primary" icon={destination.icon} className="!rounded-xl">Ajukan Penawaran</ActionButton></Link> : <ActionButton variant="primary" icon={destination.icon} disabled className="!rounded-xl opacity-55">Ajukan Penawaran</ActionButton>}
            </div>)}
            {bidderDestinations.length === 0 && <span className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-4 py-3 text-xs font-semibold text-[var(--text-soft)]">Akun ini belum memiliki identitas Company atau Tenant untuk mengikuti dan mengajukan RFQ.</span>}
            {followError && <p role="alert" className="text-xs font-medium text-red-600">{followError}</p>}
          </div>
        </div>
      </StickyActionCard>}
    </div>
  );
}

function buildExecutionSteps(rfq: Record<string, any>): ProcessStep[] {
  const rawSteps = Array.isArray(rfq.execution_steps) ? rfq.execution_steps : [];
  const statusOf = (status: unknown): ProcessStep["status"] => {
    const value = String(status ?? "").toUpperCase();
    if (rfq.execution_status === "COMPLETED" || value === "COMPLETED") return "completed";
    if (value === "REVISION_REQUIRED") return "blocked";
    if (value === "SUBMITTED") return "current";
    return "pending";
  };
  if (rawSteps.length) {
    const steps: ProcessStep[] = rawSteps.map((step: any, index: number) => ({
      id: String(step.id ?? `execution-step-${index}`),
      label: String(step.title ?? `Tahap ${index + 1}`),
      status: statusOf(step.status),
      date: step.due_date ? `Target ${dateLabel(step.due_date)}` : undefined,
      note: String(step.status ?? "").toUpperCase() === "SUBMITTED" ? "Laporan telah dikirim dan menunggu pemeriksaan." : String(step.status ?? "").toUpperCase() === "REVISION_REQUIRED" ? "Tahap sedang menunggu tindak lanjut penyedia." : undefined,
    }));
    if (rfq.execution_status !== "COMPLETED" && !steps.some((step) => step.status === "current" || step.status === "blocked")) {
      const next = steps.findIndex((step) => step.status === "pending");
      if (next >= 0) steps[next] = { ...steps[next], status: "current" };
    }
    return steps;
  }
  const complete = rfq.execution_status === "COMPLETED";
  return [
    { id: "spk", label: "Kesepakatan & SPK", status: "completed", date: `SPK ${dateLabel(rfq.execution_spk_date)}` },
    { id: "execution", label: "Pelaksanaan pekerjaan", status: complete ? "completed" : "current", note: complete ? undefined : `${Number(rfq.execution_progress_percent ?? 0).toLocaleString("id-ID", { maximumFractionDigits: 2 })}% progres keseluruhan` },
    { id: "handover", label: "Serah terima / BAST", status: complete ? "completed" : "pending", date: complete ? dateLabel(rfq.execution_completed_at) : undefined },
  ];
}

function ExpandableCopy({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const canExpand = text.length > 220;
  return <div className="mt-2">
    <p className={`whitespace-pre-line text-sm leading-6 text-[var(--text-soft)] ${canExpand && !expanded ? "line-clamp-4" : ""}`}>{text}</p>
    {canExpand && <button type="button" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded} className="mt-2 inline-flex items-center gap-1 rounded-lg py-1 text-xs font-bold text-[var(--brand-primary)] transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/40">
      {expanded ? <>Tampilkan lebih sedikit <ArrowUp size={13} /></> : <>Selengkapnya <ArrowDown size={13} /></>}
    </button>}
  </div>;
}
