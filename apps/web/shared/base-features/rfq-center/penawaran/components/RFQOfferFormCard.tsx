//==================================================================================
//apps\web\shared\base-features\rfq-center\penawaran\components\RFQOfferFormCard.tsx
//==================================================================================
import { useEffect, useState } from "react";
import { CalendarDays, Download, Eye, FileCheck2, FileText, Image as ImageIcon, Info, LoaderCircle, Trash2, X } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import TextInput from "@/components/ui/forms/TextInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import UploadField from "@/components/ui/forms/UploadField";
import { resolveRFQAttachmentUrl } from "../utils/rfq-offer.utils";
import type { RFQOfferAttachment, RFQOfferDraft, RFQOfferPaymentAccount } from "../types/rfq-offer.types";
import { RFQ_OFFER_PDF_NAME } from "../utils/rfq-offer-pdf";

type Props = {
  draft: RFQOfferDraft;
  submitted: boolean;
  attachments: RFQOfferAttachment[];
  uploadRevision: number;
  paymentAccounts: RFQOfferPaymentAccount[];
  paymentAccountsLoading: boolean;
  paymentAccountsError: string;
  onChange: (key: "durationDays" | "validUntil", value: string) => void;
  onPaymentAccountChange: (id: string) => void;
  onDocumentsChange: (files: File[]) => void;
  onRemoveAttachment: (id: string) => void;
  onCreatePdf: () => Blob | null | Promise<Blob | null>;
};

export default function RFQOfferFormCard({ draft, submitted, attachments, uploadRevision, paymentAccounts, paymentAccountsLoading, paymentAccountsError, onChange, onPaymentAccountChange, onDocumentsChange, onRemoveAttachment, onCreatePdf }: Props) {
  const retained = new Set(draft.retainedAttachmentIds);
  const existingDocuments = attachments.filter((file) => file.file_kind === "document" && retained.has(file.id) && file.original_name !== RFQ_OFFER_PDF_NAME);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewLoading, setPreviewLoading] = useState(false);
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  const openPreview = async () => {
    setPreviewLoading(true);
    try {
      const blob = await onCreatePdf();
      if (blob) setPreviewUrl(URL.createObjectURL(blob));
    } finally {
      setPreviewLoading(false);
    }
  };

  return (
    <>
    <GlassCard className="!rounded-3xl !p-5 sm:!p-6">
      <div className="mb-5 flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><FileCheck2 size={19} /></span><div><h2 className="text-xl font-bold tracking-tight text-[var(--fg)]">Surat Penawaran &amp; Komitmen</h2><p className="mt-0.5 text-sm leading-6 text-[var(--text-soft)]">Lengkapi lampiran dan komitmen yang akan dicantumkan dalam surat penawaran.</p></div></div>

      {submitted && <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3.5 py-3 text-xs leading-5 text-emerald-700"><Info size={15} className="mt-0.5 shrink-0" /><p>Penawaran sudah pernah dikirim. Perubahan yang Anda kirim akan memperbarui penawaran sebelumnya.</p></div>}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <TextInput label="Jangka waktu pemenuhan (hari)" value={draft.durationDays} onChange={(value) => onChange("durationDays", value.replace(/\D/g, ""))} type="text" inputMode="numeric" placeholder="Contoh: 14" iconLeft={<CalendarDays size={16} />} required helperText="Perkiraan waktu penyelesaian atau pengiriman." className="!text-right tabular-nums" />
        <DatePicker label="Masa berlaku penawaran" value={draft.validUntil} onChange={(value) => onChange("validUntil", value ?? "")} minDate={today} placeholder="Pilih tanggal berlaku" icon={<CalendarDays size={16} />} required helperText="Harga penawaran berlaku sampai tanggal ini." />
        <SearchableSelect
          label="Akun Pembayaran"
          ariaLabel="Akun penerima pembayaran"
          placeholder={paymentAccountsLoading ? "Memuat akun..." : "Pilih akun pembayaran (opsional)"}
          searchPlaceholder="Cari nama, bank, atau nomor akun..."
          emptyMessage={paymentAccountsError || "Belum ada akun pembayaran aktif untuk Tenant atau Company Unit ini."}
          options={paymentAccounts.map((account) => ({
            value: account.id,
            label: account.account_type === "BANK"
              ? `${account.bank_name || "Bank"} · ${account.account_number || account.account_name}${account.account_holder_name ? ` · ${account.account_holder_name}` : ""}`
              : `${account.account_name}${account.account_code ? ` · ${account.account_code}` : ""} (Kas)`,
          }))}
          value={draft.paymentAccountId}
          onChange={onPaymentAccountChange}
          disabled={paymentAccountsLoading}
          helperText="Opsional. Akun dari Tenant atau Company Unit ini akan dicantumkan dalam PDF."
          containerClassName="!mb-0 min-w-0"
        />
      </div>

      <div className="mt-5 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-4 sm:p-5">
        <div className="mb-3 flex items-start gap-2.5">
          <span className="mt-0.5 text-[var(--brand-primary)]"><FileText size={17} /></span>
          <div><h3 className="text-sm font-bold">Dokumen Pendukung</h3><p className="mt-0.5 text-xs leading-5 text-[var(--text-soft)]">Lampirkan surat, spesifikasi, sertifikat, foto, atau file relevan lainnya. Opsional, maksimal 8 file.</p></div>
        </div>
        <UploadField key={uploadRevision} label="Tambah dokumen atau foto" multiple compact accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" maxSizeMB={10} onChange={(files: File[]) => onDocumentsChange(files.slice(0, Math.max(0, 8 - existingDocuments.length)))} />
        {existingDocuments.length > 0 && <div className="mt-3 space-y-2">
          <p className="text-[11px] font-semibold text-[var(--text-soft)]">Dokumen yang tersimpan</p>
          {existingDocuments.map((file) => <div key={file.id} className="flex items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3 py-2">
            {file.mime_type.startsWith("image/") ? <ImageIcon size={15} className="shrink-0 text-[var(--brand-primary)]" /> : <FileText size={15} className="shrink-0 text-[var(--brand-primary)]" />}
            <a href={resolveRFQAttachmentUrl(file.file_url)} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate text-xs font-semibold text-[var(--fg)] hover:text-[var(--brand-primary)]">{file.original_name}</a>
            <button type="button" onClick={() => onRemoveAttachment(file.id)} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[var(--text-soft)] transition hover:bg-red-500/10 hover:text-red-600" aria-label={`Hapus ${file.original_name}`} title="Hapus dokumen"><Trash2 size={15} /></button>
          </div>)}
        </div>}
      </div>

      <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-[var(--brand-primary)]/15 bg-[var(--brand-primary-soft)]/30 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="text-sm font-bold text-[var(--fg)]">Surat Penawaran PDF dibuat otomatis</p><p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">PDF berisi rincian harga, PPN, waktu pemenuhan, masa berlaku, akun pembayaran, dan nama lampiran. File ini ikut dikirim dan dapat diunduh kedua pihak.</p></div>
        <button type="button" onClick={() => void openPreview()} disabled={previewLoading} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--brand-primary)]/25 bg-[var(--card)] px-3.5 text-xs font-bold text-[var(--brand-primary)] transition hover:border-[var(--brand-primary)]/50 disabled:opacity-60">{previewLoading ? <LoaderCircle size={15} className="animate-spin" /> : <Eye size={15} />}{previewLoading ? "Menyiapkan PDF..." : "Pratinjau PDF"}</button>
      </div>
    </GlassCard>
    {previewUrl && <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="Pratinjau Surat Penawaran PDF">
      <button type="button" className="absolute inset-0 bg-black/55 backdrop-blur-sm" onClick={() => setPreviewUrl("")} aria-label="Tutup pratinjau" />
      <div className="relative flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-soft)] px-4 py-3"><div className="flex items-center gap-2"><FileText size={17} className="text-[var(--brand-primary)]" /><span className="text-sm font-bold">Pratinjau Surat Penawaran</span></div><div className="flex items-center gap-2"><a href={previewUrl} download={RFQ_OFFER_PDF_NAME} className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border-soft)] px-3 text-xs font-semibold text-[var(--fg)]"><Download size={14} />Unduh</a><button type="button" onClick={() => setPreviewUrl("")} className="grid h-9 w-9 place-items-center rounded-lg text-[var(--text-soft)] hover:bg-[var(--surface-soft)]" aria-label="Tutup pratinjau"><X size={17} /></button></div></div>
        <iframe title="Surat Penawaran PDF" src={previewUrl} className="min-h-0 flex-1 bg-white" />
      </div>
    </div>}
    </>
  );
}
