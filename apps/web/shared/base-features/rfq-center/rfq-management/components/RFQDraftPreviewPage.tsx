"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Clock3, FileText, MapPin, Package, Paperclip, Pencil, UserRound } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import StatusPill from "@/components/ui/common/StatusPill";
import { getMyRFQDraft } from "../../rfq-create/services/rfq.service";
import type { RFQMode } from "../../rfq-create/types/rfq.types";
import { fileHref } from "../../rfq-marketplace/utils/rfq-marketplace.utils";

type Props = { mode: RFQMode; contextId: string; rfqId: string; listHref: string; editHref: string };
type RFQDetail = Record<string, any>;
const money = (value: unknown) => value == null || value === "" ? "Tidak ditentukan" : new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value) || 0);
const date = (value: unknown) => value ? new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(new Date(String(value))) : "Belum ditentukan";

export default function RFQDraftPreviewPage({ mode, contextId, rfqId, listHref, editHref }: Props) {
  const [rfq, setRFQ] = useState<RFQDetail | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let cancelled = false;
    getMyRFQDraft(mode, rfqId).then((data) => {
      const detail = (data?.rfq && typeof data.rfq === "object" ? data.rfq : data) as RFQDetail;
      if (!cancelled) setRFQ(detail);
    }).catch((reason: unknown) => {
      const responseMessage = (reason as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
      const message = Array.isArray(responseMessage) ? responseMessage.join(" ") : responseMessage;
      if (!cancelled) setError(message || (reason instanceof Error ? reason.message : "Detail draft RFQ gagal dimuat."));
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [mode, contextId, rfqId]);

  if (loading) return <main className="grid min-h-[40vh] place-items-center text-sm text-[var(--text-soft)]">Memuat pratinjau RFQ...</main>;
  if (error || !rfq) return <main className="space-y-4"><p role="alert" className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-800">{error || "RFQ tidak ditemukan."}</p><Link href={listHref} className="inline-flex items-center gap-2 text-sm font-bold text-[var(--brand-primary)]"><ArrowLeft size={16} />Kembali ke daftar RFQ</Link></main>;

  const isDraft = String(rfq.status ?? "").toUpperCase() === "DRAFT";
  const status = String(rfq.status ?? "").toUpperCase();
  const statusLabel = isDraft ? "Draft · belum dipublikasikan" : status === "PUBLISHED" ? "Dipublikasikan" : status === "CLOSED" ? "Ditutup" : status === "CANCELLED" ? "Dibatalkan" : status || "RFQ";
  const statusColor = isDraft ? "gray" : status === "PUBLISHED" ? "blue" : "emerald";
  const items: Array<Record<string, any>> = Array.isArray(rfq.items) ? rfq.items : [];
  const attachments: Array<Record<string, any>> = Array.isArray(rfq.attachments) ? rfq.attachments : [];
  const payment = typeof rfq.payment_scheme === "string" ? (() => { try { return JSON.parse(rfq.payment_scheme); } catch { return null; } })() : rfq.payment_scheme;
  return <main className="space-y-5 pb-10 text-[var(--fg)]">
    <PageHeader title={isDraft ? "Pratinjau Draft RFQ" : "Detail RFQ"} subtitle={isDraft ? "Tinjau detail dan lampiran sebelum RFQ dipublikasikan." : "Detail permintaan pengadaan dan status publikasinya."} badge={mode === "COMPANY" ? "Company · Pengadaan" : "Tenant · Pengadaan"} icon={<FileText size={25} />} gradient className="!mb-0" actions={<StatusPill color={statusColor} label={statusLabel} size="sm" />} />
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 px-4 py-3">
      <div className="min-w-0"><p className="font-mono text-xs font-bold text-[var(--brand-primary)]">{rfq.internal_reference}</p><h1 className="mt-1 truncate text-xl font-extrabold tracking-tight sm:text-2xl">{rfq.title}</h1></div>
      <div className="flex shrink-0 gap-2"><Link href={listHref} className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3 text-sm font-bold"><ArrowLeft size={15} />Kembali</Link>{isDraft && <Link href={editHref} className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 text-sm font-bold text-[var(--primary-foreground)]"><Pencil size={15} />Edit Draft</Link>}</div>
    </div>

    <div className="grid gap-4 lg:grid-cols-2">
      <GlassCard className="!rounded-3xl !p-5"><h2 className="flex items-center gap-2 font-bold"><FileText size={17} className="text-[var(--brand-primary)]" />Informasi kebutuhan</h2><div className="mt-4 space-y-3 text-sm">
        <div><span className="text-xs text-[var(--text-soft)]">Ruang lingkup</span><p className="whitespace-pre-wrap leading-6">{rfq.scope || "—"}</p></div>
        {rfq.technical_specification && <div><span className="text-xs text-[var(--text-soft)]">Spesifikasi teknis</span><p className="whitespace-pre-wrap leading-6">{rfq.technical_specification}</p></div>}
        <div className="grid gap-3 border-t border-[var(--border-soft)] pt-3 sm:grid-cols-2"><p><span className="block text-xs text-[var(--text-soft)]">Jenis pengadaan</span><b>{rfq.procurement_type === "both" ? "Barang dan jasa" : rfq.procurement_type === "jasa" ? "Jasa" : "Barang"}</b></p><p><span className="block text-xs text-[var(--text-soft)]">Metode</span><b>{rfq.procurement_method === "tender" ? "Tender" : "Negosiasi"}</b></p><p><span className="block text-xs text-[var(--text-soft)]">Jangka waktu</span><b>{rfq.duration_days} hari</b></p><p><span className="block text-xs text-[var(--text-soft)]">Estimasi anggaran</span><b>{money(rfq.estimated_budget)}</b></p></div>
      </div></GlassCard>
      <GlassCard className="!rounded-3xl !p-5"><h2 className="flex items-center gap-2 font-bold"><MapPin size={17} className="text-[var(--brand-primary)]" />Lokasi pekerjaan / pengiriman</h2><p className="mt-4 text-sm font-semibold">{[rfq.address_line, rfq.village_name, rfq.district_name, rfq.city_name, rfq.province_name, rfq.postal_code].filter(Boolean).join(", ") || "Lokasi belum tersedia"}</p><div className="mt-5 grid gap-3 border-t border-[var(--border-soft)] pt-4 sm:grid-cols-2"><p className="text-sm"><span className="block text-xs text-[var(--text-soft)]">Batas penawaran</span><b>{date(rfq.submission_deadline)}</b></p><p className="text-sm"><span className="block text-xs text-[var(--text-soft)]">Skema pembayaran</span><b>{payment?.mode === "INSTALLMENT" ? `Termin · DP ${payment.down_payment_percent}%` : "Pembayaran setelah pekerjaan diterima"}</b></p><p className="text-sm"><span className="block text-xs text-[var(--text-soft)]">Harga penawaran</span><b>{rfq.tax_treatment === "include_tax" ? "Termasuk pajak" : "Belum termasuk pajak"}</b></p><p className="text-sm"><span className="block text-xs text-[var(--text-soft)]">Lingkup Company</span><b>{rfq.requesting_unit_name ? `Unit usaha · ${rfq.requesting_unit_name}` : mode === "COMPANY" ? "Company induk" : "Tenant"}</b></p></div></GlassCard>
    </div>

    <GlassCard className="!rounded-3xl !p-5"><h2 className="flex items-center gap-2 font-bold"><Package size={17} className="text-[var(--brand-primary)]" />Rincian kebutuhan <span className="ml-auto rounded-full bg-[var(--brand-primary-soft)] px-2.5 py-1 text-xs text-[var(--brand-primary)]">{items.length} item</span></h2><ol className="mt-4 divide-y divide-[var(--border-soft)]">{items.map((item, index) => {
      const photo = attachments.find((attachment) => String(attachment.rfq_item_id) === String(item.id) && attachment.file_kind === "image");
      const imageUrl = photo?.file_url ?? item.product_image_url;
      return <li key={item.id ?? index} className="flex items-center gap-3 py-3"><span className="w-7 shrink-0 text-sm font-extrabold text-[var(--brand-primary)]">{index + 1}.</span>{imageUrl && <img src={fileHref(imageUrl)} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />}<div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{item.name}{item.brand_name ? <span className="font-medium text-[var(--text-soft)]"> · {item.brand_name}</span> : null}</p><p className="mt-0.5 text-xs text-[var(--text-soft)]">{item.item_type === "jasa" ? "Jasa" : "Barang"} · {Number(item.quantity).toLocaleString("id-ID")} {item.unit_name}</p></div></li>;
    })}</ol></GlassCard>

    {attachments.filter((item) => !item.rfq_item_id).length > 0 && <GlassCard className="!rounded-3xl !p-5"><h2 className="flex items-center gap-2 font-bold"><Paperclip size={17} className="text-[var(--brand-primary)]" />Lampiran pendukung</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{attachments.filter((item) => !item.rfq_item_id).map((item) => <a key={item.id} href={fileHref(item.file_url)} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/40 p-3 text-sm font-semibold hover:border-[var(--brand-primary)]/40">{item.file_kind === "image" ? <img src={fileHref(item.file_url)} alt="" className="h-14 w-14 rounded-lg object-cover" /> : <FileText size={20} className="shrink-0 text-[var(--brand-primary)]" />}<span className="truncate">{item.original_name}</span></a>)}</div></GlassCard>}
    {rfq.rfq_type === "tertutup" && <GlassCard className="!rounded-3xl !p-5"><h2 className="flex items-center gap-2 font-bold"><UserRound size={17} className="text-[var(--brand-primary)]" />Supplier yang diundang</h2><div className="mt-3 flex flex-wrap gap-2">{(rfq.invited_recipients ?? []).map((recipient: Record<string, any>) => <span key={`${recipient.entity_type}:${recipient.entity_id}`} className="rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-semibold">{recipient.name}</span>)}</div></GlassCard>}
    <p className="flex items-center gap-2 text-xs text-[var(--text-soft)]"><Clock3 size={14} />{isDraft ? "Draft dibuat" : "Diperbarui"} {date(rfq.updated_at ?? rfq.created_at)}</p>
  </main>;
}
