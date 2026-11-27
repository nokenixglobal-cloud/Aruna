//=============================================================================
//apps\web\app\dashboard\(company)\hr-payroll\kontrak-dokumen\utils\contract.ts
//=============================================================================
import type { ContractDisplayStatus, ContractDocumentType, ContractFormValues, ContractType, EmployeeContract } from '../types/contract';

export const CONTRACT_TYPE_LABELS: Record<ContractType, string> = {
  pkwt: 'Kontrak Waktu Tertentu (PKWT)',
  pkwtt: 'Karyawan Tetap (PKWTT)',
  freelance: 'Freelance',
  internship: 'Magang',
  daily: 'Harian',
  other: 'Lainnya',
};

export const CONTRACT_STATUS_LABELS: Record<ContractDisplayStatus, string> = {
  draft: 'Draft',
  scheduled: 'Akan dimulai',
  active: 'Aktif',
  expired: 'Berakhir',
  terminated: 'Dihentikan',
};

export const CONTRACT_DOCUMENT_LABELS: Record<ContractDocumentType, string> = {
  contract: 'Kontrak Baru',
  renewal: 'Kontrak Perpanjangan',
  addendum: 'Addendum',
  termination: 'Pengakhiran',
  other: 'Dokumen lain',
};

export const CONTRACT_DOCUMENT_OPTIONS = [
  { value: 'contract', label: 'Kontrak Baru' },
  { value: 'renewal', label: 'Kontrak Perpanjangan' },
] as const;

export function emptyContractForm(manpowerId = ''): ContractFormValues {
  return {
    manpower_id: manpowerId,
    contract_number: '',
    contract_number_mode: 'auto',
    title: '',
    contract_type: 'pkwt',
    status: 'draft',
    start_date: '',
    end_date: '',
    termination_date: '',
    termination_note: '',
    notes: '',
    document: null,
    document_type: 'contract',
  };
}

export function toContractForm(contract: EmployeeContract): ContractFormValues {
  return {
    manpower_id: contract.manpower_id ?? '',
    contract_number: contract.contract_number ?? '',
    contract_number_mode: contract.contract_number ? 'custom' : 'auto',
    title: contract.title,
    contract_type: contract.contract_type,
    status: contract.status,
    start_date: contract.start_date?.slice(0, 10) ?? '',
    end_date: contract.end_date?.slice(0, 10) ?? '',
    termination_date: contract.termination_date?.slice(0, 10) ?? '',
    termination_note: contract.termination_note ?? '',
    notes: contract.notes ?? '',
    document: null,
    document_type: contract.document_type ?? 'contract',
  };
}

export function formatContractDate(value?: string | null) {
  if (!value) return 'Tanpa batas akhir';
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

export function formatFileSize(bytes?: number | null) {
  if (!bytes) return '';
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
