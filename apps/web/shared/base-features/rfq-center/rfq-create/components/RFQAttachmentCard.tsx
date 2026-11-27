//====================================================================================
//apps\web\shared\base-features\rfq-center\rfq-create\components\RFQAttachmentCard.tsx
//====================================================================================

"use client";

import { ExternalLink, FileText, ImagePlus, Paperclip, X } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import UploadDocumentField from "@/components/ui/forms/UploadDocumentField";
import UploadGalleryField from "@/components/ui/forms/UploadGalleryField";
import type { RFQAttachmentsDraft, RFQExistingAttachment } from "../types/rfq.types";
import { fileHref } from "../../rfq-marketplace/utils/rfq-marketplace.utils";

type Props = {
  value: RFQAttachmentsDraft;
  onChange: (patch: Partial<RFQAttachmentsDraft>) => void;
  existingAttachments?: RFQExistingAttachment[];
  onRemoveExisting?: (id: string) => void;
};

export default function RFQAttachmentCard({ value, onChange, existingAttachments = [], onRemoveExisting }: Props) {
  return (
    <GlassCard className="!rounded-3xl !p-4 sm:!p-6">
      <FormSection
        title="Lampiran Pendukung"
        subtitle="Tambahkan gambar atau dokumen agar supplier memahami kebutuhan dengan lebih jelas. Lampiran bersifat opsional."
        subtitleClassName="!max-w-none w-full"
        icon={Paperclip}
        iconVariant="primary"
        divider={false}
        variant="bold"
        className="!space-y-1"
      >
        <div className="mt-0 grid gap-6 lg:grid-cols-2">
          <section className="min-w-0 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/40 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--fg)]">
              <ImagePlus size={17} className="text-[var(--brand-primary)]" />
              Gambar pendukung <span className="text-xs font-medium text-[var(--text-soft)]">(Opsional)</span>
            </div>
            <UploadGalleryField
              label="Pilih gambar"
              files={value.images}
              onChange={(files) => onChange({ images: files.filter((file) => file.type.startsWith("image/")) })}
              maxFiles={8}
              maxPreview={4}
              imageOnly
            />
            <p className="mt-2 text-xs leading-5 text-[var(--text-soft)]">
              Maksimal 8 gambar untuk foto contoh, desain, atau kondisi lokasi.
            </p>
          </section>

          <section className="min-w-0 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/40 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--fg)]">
              <FileText size={17} className="text-[var(--brand-primary)]" />
              Dokumen pendukung <span className="text-xs font-medium text-[var(--text-soft)]">(Opsional)</span>
            </div>
            <UploadDocumentField
              label="Pilih dokumen"
              value={value.documents}
              onChange={(documents) => onChange({ documents })}
              accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv"
              multiple
              compact
              helperText="Format yang didukung: PDF, Word, Excel, PowerPoint, TXT, dan CSV."
            />
            <p className="mt-2 text-xs leading-5 text-[var(--text-soft)]">
              Lampirkan spesifikasi, gambar kerja, daftar kebutuhan, atau dokumen acuan.
            </p>
          </section>
        </div>
        {existingAttachments.length > 0 && <div className="mt-5 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/35 p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div><p className="text-sm font-bold text-[var(--fg)]">Lampiran tersimpan</p><p className="mt-0.5 text-xs text-[var(--text-soft)]">Lampiran lama tetap disimpan kecuali dihapus dari daftar ini.</p></div>
            <span className="rounded-full bg-[var(--brand-primary-soft)] px-2.5 py-1 text-xs font-bold text-[var(--brand-primary)]">{existingAttachments.length} file</span>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2">
            {existingAttachments.map((attachment) => <li key={attachment.id} className="flex min-w-0 items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3 py-2">
              {attachment.file_kind === "image" ? <ImagePlus size={15} className="shrink-0 text-[var(--brand-primary)]" /> : <FileText size={15} className="shrink-0 text-[var(--brand-primary)]" />}
              <a href={fileHref(attachment.file_url)} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate text-xs font-semibold text-[var(--fg)] hover:text-[var(--brand-primary)]" title={attachment.original_name}>{attachment.original_name}<ExternalLink size={11} className="ml-1 inline" /></a>
              {onRemoveExisting && <button type="button" onClick={() => onRemoveExisting(attachment.id)} aria-label={`Hapus lampiran ${attachment.original_name}`} title="Hapus lampiran" className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[var(--text-soft)] transition hover:bg-red-500/10 hover:text-red-600"><X size={14} /></button>}
            </li>)}
          </ul>
        </div>}
      </FormSection>
    </GlassCard>
  );
}
