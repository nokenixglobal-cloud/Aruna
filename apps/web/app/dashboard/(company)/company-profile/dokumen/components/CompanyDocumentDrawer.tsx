//=============================================================================================
//apps\web\app\dashboard\(company)\company-profile\dokumen\components\CompanyDocumentDrawer.tsx
//=============================================================================================
'use client';

import { useEffect, useState } from 'react';
import { FileCheck2, FileText, Save, X } from 'lucide-react';
import Drawer from '@/components/Drawer';
import ActionButton from '@/components/ui/buttons/ActionButton';
import FormSection from '@/components/ui/forms/FormSection';
import SearchableSelect from '@/components/ui/forms/SearchableSelect';
import TextAreaInput from '@/components/ui/forms/TextAreaInput';
import TextInput from '@/components/ui/forms/TextInput';
import UploadDocumentField from '@/components/ui/forms/UploadDocumentField';
import { COMPANY_DOCUMENT_AREAS, EMPTY_COMPANY_DOCUMENT_FORM, type CompanyDocument, type CompanyDocumentCategory, type CompanyDocumentForm } from '../types/companyDocument.types';

type Props = {
  open: boolean;
  current: CompanyDocument | null;
  defaultCategory: CompanyDocumentCategory;
  saving: boolean;
  error: string;
  onClose: () => void;
  onSave: (form: CompanyDocumentForm, file: File | null, current: CompanyDocument | null) => Promise<boolean>;
};

export default function CompanyDocumentDrawer({ open, current, defaultCategory, saving, error, onClose, onSave }: Props) {
  const [form, setForm] = useState<CompanyDocumentForm>(EMPTY_COMPANY_DOCUMENT_FORM);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState('');

  useEffect(() => {
    if (!open) return;
    setForm(current ? { category: current.category, title: current.title, description: current.description || '' } : { ...EMPTY_COMPANY_DOCUMENT_FORM, category: defaultCategory });
    setFiles([]);
    setFileError('');
  }, [open, current, defaultCategory]);

  const submit = async () => {
    setFileError('');
    if (!form.title.trim()) return;
    if (!current && !files[0]) { setFileError('Pilih file dokumen.'); return; }
    if (files[0]?.size && files[0].size > 20 * 1024 * 1024) { setFileError('Ukuran file maksimal 20 MB.'); return; }
    if (await onSave(form, files[0] ?? null, current)) onClose();
  };

  const categoryTitle = COMPANY_DOCUMENT_AREAS.find((area) => area.id === form.category)?.title.toLocaleLowerCase('id-ID') ?? '';
  return <Drawer open={open} onClose={() => { if (!saving) onClose(); }} title={current ? 'Ubah dokumen' : `Tambah dokumen ${categoryTitle}`} description="Simpan arsip perusahaan dengan kategorinya." size="lg" contentClassName="space-y-5" footer={<div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><ActionButton variant="secondary" icon={<X size={16} />} onClick={onClose} disabled={saving}>Batal</ActionButton><ActionButton variant="primary" icon={<Save size={16} />} onClick={() => void submit()} loading={saving} disabled={saving || !form.title.trim() || (!current && !files[0])}>Simpan dokumen</ActionButton></div>}>
    {(error || fileError) && <div role="alert" className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-700 dark:text-red-300">{fileError || error}</div>}
    <FormSection title="Informasi dokumen" subtitle="Pilih kategori dan beri nama yang mudah dicari." icon={FileText} iconVariant="primary">
      <div className="space-y-4">
        <SearchableSelect label="Kategori dokumen" value={form.category} onChange={(category) => setForm((previous) => ({ ...previous, category: category as CompanyDocumentForm['category'] }))} placeholder="Pilih kategori" searchPlaceholder="Cari kategori..." options={COMPANY_DOCUMENT_AREAS.map((area) => ({ value: area.id, label: area.title }))} required />
        <TextInput label="Nama dokumen" value={form.title} onChange={(title) => setForm((previous) => ({ ...previous, title: String(title) }))} placeholder="Contoh: SOP Penerimaan Barang" required maxLength={180} />
        <TextAreaInput label="Deskripsi" value={form.description} onChange={(description) => setForm((previous) => ({ ...previous, description: String(description) }))} placeholder="Ringkasan isi atau kegunaan dokumen" rows={2} />
      </div>
    </FormSection>
    <FormSection title="Lampiran dokumen" subtitle="PDF, Word, Excel, PowerPoint, JPG, atau PNG · maksimal 20 MB." icon={FileCheck2} iconVariant="primary">
      {current && !files.length && <div className="mb-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-2 text-xs text-[var(--text-soft)]">File saat ini: <span className="font-semibold text-[var(--fg)]">{current.original_filename}</span></div>}
      <UploadDocumentField label="Pilih file" value={files} onChange={(selected) => { setFiles(selected); setFileError(''); }} accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png" multiple={false} helperText={current ? 'Pilih file baru bila ingin mengganti lampiran.' : 'File diunggah saat dokumen disimpan.'} disabled={saving} />
    </FormSection>
  </Drawer>;
}
