"use client";

import { useEffect, useState } from "react";
import { FileCheck2, FileText, Save, X } from "lucide-react";
import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import FormSection from "@/components/ui/forms/FormSection";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import TextInput from "@/components/ui/forms/TextInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import UploadDocumentField from "@/components/ui/forms/UploadDocumentField";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import type { CompanyLegalitas, CompanyLegalitasForm } from "../types/companyLegalitas.types";
import { EMPTY_COMPANY_LEGALITAS_FORM } from "../types/companyLegalitas.types";
import { resolveCompanyLegalitasFile, toCompanyLegalitasForm } from "../utils/companyLegalitas.utils";
import { COMMON_COMPANY_LEGALITIES, isUniqueCompanyLegality, OTHER_LEGALITY_OPTION } from "../utils/companyLegalitasOptions";

type Props = {
  open: boolean;
  current: CompanyLegalitas | null;
  rows: CompanyLegalitas[];
  saving: boolean;
  error: string;
  onClose: () => void;
  onSave: (form: CompanyLegalitasForm, file: File | null, current: CompanyLegalitas | null) => Promise<boolean>;
};

export default function CompanyLegalitasDrawer({ open, current, rows, saving, error, onClose, onSave }: Props) {
  const [form, setForm] = useState<CompanyLegalitasForm>(EMPTY_COMPANY_LEGALITAS_FORM);
  const [file, setFile] = useState<File[]>([]);
  const [selectedType, setSelectedType] = useState("");
  const sourceManaged = Boolean(current?.source_key);

  useEffect(() => {
    if (!open) return;
    setForm(toCompanyLegalitasForm(current));
    setFile([]);
    setSelectedType(current && COMMON_COMPANY_LEGALITIES.includes(current.nama as typeof COMMON_COMPANY_LEGALITIES[number]) ? current.nama : current ? OTHER_LEGALITY_OPTION : "");
  }, [open, current]);

  const update = <K extends keyof CompanyLegalitasForm>(key: K, value: CompanyLegalitasForm[K]) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const submit = async () => {
    if (!selectedType || !form.nama.trim()) return;
    if (await onSave(form, file[0] ?? null, current)) onClose();
  };

  return (
    <Drawer
      open={open}
      onClose={() => { if (!saving) onClose(); }}
      title={current ? `Edit ${current.nama}` : "Tambah dokumen legalitas"}
      description={sourceManaged ? "Perbarui data dan unggah dokumen legalitas di sini." : "Catat informasi dan unggah dokumen legal perusahaan."}
      size="lg"
      contentClassName="space-y-5"
      footer={(
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <ActionButton variant="secondary" icon={<X size={16} />} onClick={onClose} disabled={saving}>Batal</ActionButton>
          <ActionButton variant="primary" icon={<Save size={16} />} onClick={() => void submit()} loading={saving} disabled={saving || !form.nama.trim()}>{current ? "Simpan perubahan" : "Simpan dokumen"}</ActionButton>
        </div>
      )}
    >
      {error && <div role="alert" className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-700 dark:text-red-300">{error}</div>}

      {sourceManaged && (
        <div className="flex items-start gap-3 rounded-2xl border border-[var(--brand-primary)]/20 bg-[var(--brand-primary-soft)] p-4 text-sm text-[var(--fg)]">
          <FileCheck2 size={18} className="mt-0.5 shrink-0 text-[var(--brand-primary)]" />
          <p>Data NIB/NPWP juga tampil di Identitas Perusahaan. Perubahan di sini menjadi data yang digunakan pada kedua modul.</p>
        </div>
      )}

      <FormSection title="Informasi dokumen" subtitle="Masukkan nama, nomor, dan masa berlaku legalitas." icon={FileText} iconVariant="primary">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <SearchableSelect
              label="Jenis legalitas"
              value={selectedType}
              onChange={(value) => {
                setSelectedType(value);
                if (value !== OTHER_LEGALITY_OPTION) update("nama", value);
                else if (!current) update("nama", "");
              }}
              placeholder="Pilih jenis legalitas"
              searchPlaceholder="Cari jenis dokumen..."
              options={[
                ...COMMON_COMPANY_LEGALITIES
                  .filter((name) => !isUniqueCompanyLegality(name) || !rows.some((row) => row.id !== current?.id && (row.source_key === name.toLocaleLowerCase("id-ID") || row.nama.trim().toLocaleLowerCase("id-ID") === name.toLocaleLowerCase("id-ID"))))
                  .map((name) => ({ value: name, label: name })),
                { value: OTHER_LEGALITY_OPTION, label: "Lainnya" },
              ]}
              disabled={sourceManaged}
              required
            />
            {selectedType === OTHER_LEGALITY_OPTION && <TextInput label="Nama legalitas lainnya" value={form.nama} onChange={(value) => update("nama", value)} placeholder="Ketik nama dokumen legalitas" required maxLength={150} />}
          </div>
          <TextInput label="Nomor dokumen" value={form.nomor} onChange={(value) => update("nomor", value)} placeholder="Masukkan nomor dokumen" maxLength={100} />
          {selectedType?.startsWith("Akta ") ? <>
            <TextInput label="Nama notaris" value={form.nama_notaris} onChange={(value) => update("nama_notaris", value)} placeholder="Nama notaris" maxLength={150} />
            <TextInput label="Kedudukan notaris" value={form.kedudukan_notaris} onChange={(value) => update("kedudukan_notaris", value)} placeholder="Kota/kabupaten" maxLength={100} />
          </> : <TextInput label="Instansi penerbit" value={form.instansi_penerbit} onChange={(value) => update("instansi_penerbit", value)} placeholder="Contoh: Kementerian Hukum" maxLength={150} />}
          {selectedType?.startsWith("SBU ") && <>
            <TextInput label="Klasifikasi / subklasifikasi" value={form.klasifikasi} onChange={(value) => update("klasifikasi", value)} placeholder="Contoh: gedung, jalan, konsultansi" maxLength={200} />
            <TextInput label="Kualifikasi" value={form.kualifikasi} onChange={(value) => update("kualifikasi", value)} placeholder="Contoh: kecil, menengah, besar" maxLength={100} />
          </>}
          <DatePicker label="Tanggal terbit" value={form.tanggal_terbit} onChange={(value) => update("tanggal_terbit", value ?? "")} placeholder="Pilih tanggal terbit" />
          <DatePicker label="Tanggal berakhir (opsional)" value={form.tanggal_berakhir} onChange={(value) => update("tanggal_berakhir", value ?? "")} placeholder="Pilih jika memiliki masa berlaku" />
          <div className="sm:col-span-2">
            <TextAreaInput label="Keterangan" value={form.keterangan} onChange={(value) => update("keterangan", value)} placeholder="Catatan tambahan (opsional)" rows={3} />
          </div>
        </div>
      </FormSection>

      <FormSection title="File dokumen" subtitle="Pilih PDF atau gambar yang jelas dan mudah dibaca." icon={FileCheck2} iconVariant="primary">
        <UploadDocumentField
          label="Dokumen legalitas"
          value={file}
          onChange={setFile}
          accept=".pdf,.jpg,.jpeg,.png,.webp"
          multiple={false}
          existingUrls={form.file_url ? [resolveCompanyLegalitasFile(form.file_url)] : []}
          onRemoveExisting={() => update("file_url", "")}
          helperText="PDF atau gambar · file diunggah saat disimpan"
          disabled={saving}
        />
      </FormSection>
    </Drawer>
  );
}
