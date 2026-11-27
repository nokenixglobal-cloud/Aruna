//=======================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\kontrak-dokumen\components\ContractFormDrawer.tsx
//=======================================================================================
'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Paperclip, Save, X, XCircle } from 'lucide-react';
import Drawer from '@/components/Drawer';
import ActionButton from '@/components/ui/buttons/ActionButton';
import DatePicker from '@/components/ui/forms/DatePicker';
import SearchableSelect from '@/components/ui/forms/SearchableSelect';
import TextAreaInput from '@/components/ui/forms/TextAreaInput';
import TextInput from '@/components/ui/forms/TextInput';
import type { ContractEmployee, ContractFormValues, EmployeeContract } from '../types/contract';
import { contractDocumentUrl, contractDocumentVersionUrl, manpowerSupportingDocumentUrl, previewContractNumber } from '../services/contractService';
import { CONTRACT_DOCUMENT_LABELS, CONTRACT_DOCUMENT_OPTIONS, CONTRACT_TYPE_LABELS, emptyContractForm, formatFileSize, toContractForm } from '../utils/contract';

type Props = {
  open: boolean;
  contract: EmployeeContract | null;
  initialEmployeeId?: string;
  employees: ContractEmployee[];
  saving: boolean;
  onClose: () => void;
  onSave: (values: ContractFormValues, contractId?: string) => Promise<void>;
};

const TYPE_OPTIONS = Object.entries(CONTRACT_TYPE_LABELS).map(([value, label]) => ({ value, label }));
const DOCUMENT_OPTIONS = [...CONTRACT_DOCUMENT_OPTIONS];
const STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft' },
  { value: 'active', label: 'Aktif' },
  { value: 'terminated', label: 'Dihentikan' },
];

export function ContractFormDrawer({ open, contract, initialEmployeeId = '', employees, saving, onClose, onSave }: Props) {
  const [form, setForm] = useState<ContractFormValues>(emptyContractForm);
  const [fileError, setFileError] = useState<string | null>(null);
  const [numberLoading, setNumberLoading] = useState(false);
  const [numberError, setNumberError] = useState<string | null>(null);
  const editing = Boolean(contract);
  const selectedEmployee = employees.find((employee) => employee.id === form.manpower_id);

  useEffect(() => {
    setForm(contract ? toContractForm(contract) : emptyContractForm(initialEmployeeId));
    setFileError(null);
    setNumberError(null);
  }, [contract, initialEmployeeId, open]);

  useEffect(() => {
    if (!open || (editing && contract?.contract_number) || form.contract_number_mode !== 'auto') return;
    let current = true;
    const year = form.start_date ? Number(form.start_date.slice(0, 4)) : new Date().getFullYear();
    setNumberLoading(true);
    setNumberError(null);
    previewContractNumber(form.contract_type, year)
      .then((response) => {
        if (!current) return;
        setForm((value) => value.contract_number_mode === 'auto' && value.contract_type === form.contract_type
          ? { ...value, contract_number: response.data.contract_number }
          : value);
      })
      .catch((error: unknown) => {
        if (!current) return;
        setForm((value) => value.contract_number_mode === 'auto' ? { ...value, contract_number: '' } : value);
        setNumberError(error instanceof Error ? error.message : 'Nomor otomatis belum dapat dimuat.');
      })
      .finally(() => { if (current) setNumberLoading(false); });
    return () => { current = false; };
  }, [open, editing, contract?.contract_number, form.contract_type, form.start_date, form.contract_number_mode]);

  const update = <K extends keyof ContractFormValues>(key: K, value: ContractFormValues[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFileError(null);
    if (form.status === 'active' && !form.document && !contract?.has_document) {
      setFileError('Unggah PDF kontrak yang sudah ditandatangani sebelum mengaktifkannya.');
      return;
    }
    if (form.status === 'active' && !contract?.has_document && !['contract', 'renewal'].includes(form.document_type)) {
      setFileError('Dokumen utama untuk kontrak aktif harus berupa kontrak utama atau perpanjangan.');
      return;
    }
    if (form.status === 'terminated' && !form.termination_date) {
      setFileError('Tanggal pengakhiran wajib diisi.');
      return;
    }
    if (form.status === 'terminated' && !form.termination_note.trim()) {
      setFileError('Alasan pengakhiran wajib diisi.');
      return;
    }
    void onSave(form, contract?.id);
  };

  return <Drawer
    open={open}
    onClose={() => { if (!saving) onClose(); }}
    title={editing ? 'Ubah Kontrak Karyawan' : 'Tambah Kontrak Karyawan'}
    description="Simpan data kontrak, tinjau PDF hasil sistem, lalu arsipkan salinan yang sudah ditandatangani."
    size="md"
    closeOnOverlayClick={!saving}
    closeOnEscape={!saving}
    contentClassName="px-4 pb-6 pt-4 sm:px-5"
    footer={<div className="grid grid-cols-2 gap-2"><ActionButton fullWidth variant="secondary" disabled={saving} icon={XCircle} onClick={onClose}>Batal</ActionButton><ActionButton type="submit" form="contract-form" fullWidth variant="primary" loading={saving} disabled={saving} icon={Save}>Simpan Kontrak</ActionButton></div>}
  >
    <form id="contract-form" onSubmit={submit} className="space-y-4">
      <div className="space-y-3">
        <div>
          <SearchableSelect
            label="Karyawan Aktif"
            placeholder="Pilih karyawan"
            options={employees.filter((employee) => editing || employee.employment_status === 'active').map((employee) => ({
              value: employee.id,
              label: `${employee.employee_name} · ${employee.jabatan_name || 'Tanpa jabatan'} · ${employee.placement_name || 'Kantor Pusat'}${employee.employment_status === 'inactive' ? ' · Keluar' : ''}`,
            }))}
            value={form.manpower_id}
            onChange={(value) => update('manpower_id', value)}
            disabled={editing || saving}
            required
          />
        </div>
        <SearchableSelect
          label="Jenis Kontrak"
          options={TYPE_OPTIONS}
          value={form.contract_type}
          onChange={(value) => setForm((current) => ({
            ...current,
            contract_type: value as ContractFormValues['contract_type'],
            contract_number: editing ? current.contract_number : '',
            contract_number_mode: editing ? current.contract_number_mode : 'auto',
          }))}
          required
        />
        <TextInput
          label="Nomor Surat"
          value={form.contract_number}
          onChange={(value) => setForm((current) => ({
            ...current,
            contract_number: value,
            contract_number_mode: value.trim() ? 'custom' : 'auto',
          }))}
          placeholder={numberLoading ? 'Membuat nomor otomatis…' : 'Nomor otomatis, bisa disesuaikan'}
          helperText={numberError ?? (form.contract_number_mode === 'auto' ? 'Nomor mengikuti jenis kontrak, inisial Company aktif, dan tahun mulai.' : 'Nomor custom. Sistem akan memeriksa agar tidak duplikat.')}
          error={numberError ?? undefined}
          loading={numberLoading}
          maxLength={100}
        />
        <TextInput label="Nama Kontrak" value={form.title} onChange={(value) => update('title', value)} placeholder="Contoh: Perjanjian Kerja Waktu Tertentu" required maxLength={150} />
        <SearchableSelect label="Status" options={STATUS_OPTIONS} value={form.status} onChange={(value) => update('status', value as ContractFormValues['status'])} required />
        <div>
          <DatePicker label="Tanggal Mulai" value={form.start_date} onChange={(value) => update('start_date', value ?? '')} placeholder="Pilih tanggal mulai" required />
          <p className="mt-1 text-[10px] text-[var(--text-soft)]">Tanggal ini juga digunakan sebagai tanggal tanda tangan.</p>
        </div>
        <DatePicker label="Tanggal Berakhir" value={form.end_date} onChange={(value) => update('end_date', value ?? '')} placeholder="Kosongkan untuk tanpa batas akhir" />
        {form.status === 'terminated' && <DatePicker label="Tanggal Pengakhiran" value={form.termination_date} onChange={(value) => update('termination_date', value ?? '')} placeholder="Pilih tanggal pengakhiran" required />}
      </div>

      {selectedEmployee && <section className="space-y-2 rounded-xl border border-[var(--border-soft)] p-3">
        <div><p className="text-xs font-semibold text-[var(--fg)]">Dokumen pendukung Manpower</p><p className="mt-1 text-[10px] text-[var(--text-soft)]">Berkas yang sudah diunggah pada data Manpower tetap tersedia di sini untuk ditinjau.</p></div>
        {selectedEmployee.supporting_documents?.length ? <ul className="space-y-1.5">{selectedEmployee.supporting_documents.map((document) => <li key={document.id} className="flex items-center justify-between gap-3 rounded-lg bg-[var(--surface-soft)] px-2.5 py-2"><a href={manpowerSupportingDocumentUrl(selectedEmployee.id, document.id)} target="_blank" rel="noreferrer" className="min-w-0 truncate text-[10px] font-semibold text-[var(--primary)] underline">{document.filename}</a><span className="shrink-0 text-[9px] text-[var(--text-soft)]">{formatFileSize(document.size)}</span></li>)}</ul> : <p className="text-[10px] text-[var(--text-soft)]">Belum ada dokumen pendukung pada data Manpower ini.</p>}
      </section>}

      {form.status === 'terminated' && <TextAreaInput label="Alasan Pengakhiran" value={form.termination_note} onChange={(value) => update('termination_note', value)} rows={2} placeholder="Catat alasan atau dasar pengakhiran kontrak" />}
      <TextAreaInput label="Catatan" value={form.notes} onChange={(value) => update('notes', value)} rows={2} placeholder="Catatan tambahan (opsional)" />

      <section className="space-y-2 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-3">
        <div className="flex items-start justify-between gap-3">
          <div><p className="text-xs font-semibold text-[var(--fg)]">Arsip kontrak yang sudah ditandatangani</p><p className="mt-1 text-[10px] leading-4 text-[var(--text-soft)]">Pratinjau PDF dibuat dari data kontrak. Setelah dicetak dan ditandatangani, unggah salinan finalnya di sini. Maksimal 500 KB.</p></div>
          <ActionButton variant="outline" size="sm" icon={Paperclip} asFilePicker accept="application/pdf,.pdf" disabled={saving} onFileSelect={(file) => {
            if (file.type !== 'application/pdf' || !file.name.toLowerCase().endsWith('.pdf')) {
              setFileError('Lampiran harus berupa file PDF.');
              return;
            }
            if (file.size > 500 * 1024) {
              setFileError('Ukuran PDF maksimal 500 KB.');
              return;
            }
            setFileError(null);
            update('document', file);
          }}>{form.document ? 'Pilih ulang' : 'Unggah PDF final'}</ActionButton>
        </div>
        <SearchableSelect label="Jenis Dokumen" options={DOCUMENT_OPTIONS} value={form.document_type} onChange={(value) => update('document_type', value as ContractFormValues['document_type'])} disabled={saving} required />
        {form.document && <div className="flex items-center gap-2 rounded-lg border border-[var(--border-soft)] bg-[var(--surface)] px-2.5 py-2"><p className="min-w-0 flex-1 break-all text-[10px] font-medium text-[var(--primary)]">{form.document.name}</p><button type="button" aria-label="Lepas file yang dipilih" title="Lepas file yang dipilih" onClick={() => update('document', null)} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--text-soft)] transition hover:bg-[var(--danger)]/10 hover:text-[var(--danger)]"><X size={14} /></button></div>}
        {!form.document && contract?.has_document && <a className="inline-flex text-[10px] font-semibold text-[var(--primary)] underline" href={contractDocumentUrl(contract.id)} target="_blank" rel="noreferrer">Lihat PDF tersimpan · {contract.file_name}</a>}
        {contract?.documents?.length ? <div className="space-y-1 border-t border-[var(--border-soft)] pt-2"><p className="text-[10px] font-semibold text-[var(--fg)]">Riwayat dokumen</p>{contract.documents.map((document) => <a key={document.id} className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-[10px] hover:bg-[var(--surface)]" href={contractDocumentVersionUrl(contract.id, document.id)} target="_blank" rel="noreferrer"><span className="min-w-0 truncate font-medium text-[var(--primary)]">{CONTRACT_DOCUMENT_LABELS[document.document_type]} · {document.file_name}</span><span className="shrink-0 text-[var(--text-soft)]">{formatFileSize(document.file_size)}</span></a>)}</div> : null}
        {fileError && <p role="alert" className="text-[10px] font-medium text-[var(--danger)]">{fileError}</p>}
      </section>

    </form>
  </Drawer>;
}
