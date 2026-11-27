//=======================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\kontrak-dokumen\components\ContractEmployeeDetailDrawer.tsx
//=======================================================================================
'use client';

import { BriefcaseBusiness, CalendarDays, Eye, FileText, Mail, MapPin, Pencil, UserRound } from 'lucide-react';
import type { ReactNode } from 'react';
import Drawer from '@/components/Drawer';
import ActionButton from '@/components/ui/buttons/ActionButton';
import type { ContractEmployeeRow, EmployeeContract } from '../types/contract';
import { contractDocumentUrl, contractDocumentVersionUrl, manpowerSupportingDocumentUrl } from '../services/contractService';
import { CONTRACT_DOCUMENT_LABELS, CONTRACT_TYPE_LABELS, formatContractDate, formatFileSize } from '../utils/contract';
import { ContractStatusBadge } from './ContractStatusBadge';

type Props = {
  open: boolean;
  row: ContractEmployeeRow | null;
  onClose: () => void;
  onCreateContract: (employeeId: string) => void;
  onEditContract: (contract: EmployeeContract) => void;
  onPreviewContract: (contract: EmployeeContract) => void;
};

function DetailRow({ icon, label, value }: { icon: ReactNode; label: string; value?: string | null }) {
  return <div className="flex items-start gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface)] p-3">
    <span className="mt-0.5 text-[var(--primary)]">{icon}</span>
    <div className="min-w-0"><p className="text-[10px] font-medium text-[var(--text-soft)]">{label}</p><p className="mt-0.5 break-words text-xs font-semibold text-[var(--fg)]">{value || '—'}</p></div>
  </div>;
}

function ContractHistoryItem({ contract, onPreview }: { contract: EmployeeContract; onPreview: () => void }) {
  return <article className="space-y-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface)] p-3.5">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0"><p className="truncate text-xs font-bold text-[var(--fg)]">{contract.title}</p><p className="mt-1 text-[10px] text-[var(--text-soft)]">{CONTRACT_TYPE_LABELS[contract.contract_type]}{contract.contract_number ? ` · ${contract.contract_number}` : ''}</p></div>
      <ContractStatusBadge status={contract.display_status} />
    </div>
    <div className="flex items-start gap-2 text-[10px] text-[var(--text-soft)]"><CalendarDays size={13} className="mt-0.5 shrink-0 text-[var(--primary)]" /><span>{formatContractDate(contract.start_date)} – {formatContractDate(contract.end_date)}</span></div>
    {contract.termination_date && <p className="text-[10px] text-[var(--text-soft)]">Tanggal pengakhiran: <span className="font-semibold text-[var(--fg)]">{formatContractDate(contract.termination_date)}</span></p>}
    {contract.termination_note && <p className="rounded-lg bg-[var(--surface-soft)] px-2.5 py-2 text-[10px] leading-4 text-[var(--text-soft)]"><span className="font-semibold text-[var(--fg)]">Alasan pengakhiran: </span>{contract.termination_note}</p>}
    {contract.notes && <p className="rounded-lg bg-[var(--surface-soft)] px-2.5 py-2 text-[10px] leading-4 text-[var(--text-soft)]"><span className="font-semibold text-[var(--fg)]">Catatan: </span>{contract.notes}</p>}
    <div className="space-y-1.5">
      {contract.documents?.length ? contract.documents.map((document) => <a key={document.id} href={contractDocumentVersionUrl(contract.id, document.id)} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-lg border border-[var(--border-soft)] px-2.5 py-2 hover:bg-[var(--surface-soft)]"><FileText size={14} className="shrink-0 text-[var(--primary)]" /><span className="min-w-0 flex-1 truncate text-[10px] font-semibold text-[var(--primary)]">{CONTRACT_DOCUMENT_LABELS[document.document_type]} · {document.file_name}</span><span className="shrink-0 text-[9px] text-[var(--text-soft)]">{formatFileSize(document.file_size)}</span></a>) : contract.has_document ? <a href={contractDocumentUrl(contract.id)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[var(--primary)] underline"><FileText size={13} />{contract.file_name || 'Lihat PDF kontrak'}</a> : <p className="text-[10px] text-[var(--text-soft)]">Belum ada salinan final bertanda tangan. PDF draf dapat dibuka melalui tombol Pratinjau PDF.</p>}
    </div>
    <div className="flex justify-end border-t border-[var(--border-soft)] pt-2"><ActionButton size="xs" variant="outline" icon={Eye} onClick={onPreview}>Pratinjau PDF</ActionButton></div>
  </article>;
}

export function ContractEmployeeDetailDrawer({ open, row, onClose, onCreateContract, onEditContract, onPreviewContract }: Props) {
  if (!row) return null;
  const latest = row.latest_contract;
  const mayCreate = Boolean(row.employee && row.employment_status === 'active');
  const latestIsEditable = Boolean(latest && ['draft', 'scheduled', 'active'].includes(latest.display_status));
  const footerAction = latestIsEditable && latest
    ? <ActionButton fullWidth variant="primary" icon={Pencil} onClick={() => onEditContract(latest)}>Ubah Kontrak Terbaru</ActionButton>
    : mayCreate
      ? <ActionButton fullWidth variant="primary" icon={BriefcaseBusiness} onClick={() => onCreateContract(row.employee!.id)}>{latest ? 'Buat Kontrak Baru' : 'Buat Kontrak'}</ActionButton>
      : null;

  return <Drawer
    open={open}
    onClose={onClose}
    title="Detail Karyawan & Kontrak"
    description="Informasi penempatan, status kontrak, dan arsip dokumen karyawan."
    size="md"
    contentClassName="space-y-4 px-4 pb-6 pt-4 sm:px-5"
    footer={<div className={`grid ${footerAction ? 'grid-cols-2' : 'grid-cols-1'} gap-2`}><ActionButton fullWidth variant="secondary" onClick={onClose}>Tutup</ActionButton>{footerAction}</div>}
  >
    <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><UserRound size={20} /></span>
        <div className="min-w-0 flex-1"><h3 className="truncate text-sm font-bold text-[var(--fg)]">{row.employee_name}</h3><p className="mt-0.5 text-[10px] text-[var(--text-soft)]">{row.employment_status === 'active' ? 'Manpower aktif' : row.employment_status === 'inactive' ? 'Manpower sudah keluar' : 'Arsip karyawan'}</p></div>
        {latest ? <ContractStatusBadge status={latest.display_status} /> : <span className="rounded-full border border-[var(--warning)]/20 bg-[var(--warning)]/10 px-2.5 py-1 text-[10px] font-semibold text-[var(--warning)]">Belum berkontrak</span>}
      </div>
    </section>

    <div className="grid gap-2">
      <DetailRow icon={<BriefcaseBusiness size={15} />} label="Jabatan" value={row.jabatan_name} />
      <DetailRow icon={<MapPin size={15} />} label="Penempatan" value={row.placement_name || 'Kantor Pusat'} />
      {row.employee?.email && <DetailRow icon={<Mail size={15} />} label="Email" value={row.employee.email} />}
    </div>

    {row.employee && <section className="space-y-2">
      <div><h3 className="text-xs font-bold text-[var(--fg)]">Dokumen pendukung Manpower</h3><p className="mt-1 text-[10px] leading-4 text-[var(--text-soft)]">Berkas dari pengajuan Manpower tetap tersedia untuk pemeriksaan.</p></div>
      {row.employee.supporting_documents?.length ? <ul className="space-y-1.5">{row.employee.supporting_documents.map((document) => <li key={document.id}><a href={manpowerSupportingDocumentUrl(row.employee!.id, document.id)} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-xl border border-[var(--border-soft)] px-3 py-2.5 hover:bg-[var(--surface-soft)]"><FileText size={15} className="shrink-0 text-[var(--primary)]" /><span className="min-w-0 flex-1 truncate text-[10px] font-semibold text-[var(--primary)]">{document.filename}</span><span className="shrink-0 text-[9px] text-[var(--text-soft)]">{formatFileSize(document.size)}</span></a></li>)}</ul> : <p className="rounded-xl border border-dashed border-[var(--border-soft)] px-3 py-4 text-center text-[10px] text-[var(--text-soft)]">Belum ada dokumen pendukung Manpower.</p>}
    </section>}

    <section className="space-y-2">
      <div className="flex items-end justify-between gap-3"><div><h3 className="text-xs font-bold text-[var(--fg)]">Riwayat Kontrak</h3><p className="mt-1 text-[10px] text-[var(--text-soft)]">{row.contracts.length} kontrak tercatat</p></div></div>
      {row.contracts.length ? <div className="space-y-2">{row.contracts.map((contract) => <ContractHistoryItem key={contract.id} contract={contract} onPreview={() => onPreviewContract(contract)} />)}</div> : <p className="rounded-xl border border-dashed border-[var(--border-soft)] px-3 py-4 text-center text-[10px] text-[var(--text-soft)]">Belum ada kontrak. Gunakan tombol di bawah untuk membuat kontrak pertama.</p>}
    </section>
  </Drawer>;
}
