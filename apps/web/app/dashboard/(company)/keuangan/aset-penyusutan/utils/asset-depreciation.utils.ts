import type { DepreciationStatus } from '../types/asset-depreciation.types';

export function getCurrentDepreciationPeriod() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function formatDepreciationCurrency(value: number) {
  return `Rp ${Math.round(Number(value) || 0).toLocaleString('id-ID')}`;
}

export function formatDepreciationDate(value?: string | null) {
  if (!value) return '—';
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDepreciationPeriod(value: string) {
  const [year, month] = value.split('-').map(Number);
  if (!year || !month) return value;
  return new Date(year, month - 1, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
}

export function depreciationStatusLabel(status: DepreciationStatus) {
  const labels: Record<DepreciationStatus, string> = {
    ACTIVE: 'Dalam jadwal',
    FULLY_DEPRECIATED: 'Masa manfaat habis',
    NOT_OWNED: 'Bukan aset milik',
    NOT_ACQUIRED: 'Belum diperoleh',
    MISSING_USEFUL_LIFE: 'Masa manfaat kosong',
    INVALID_VALUES: 'Periksa nilai aset',
    UNSUPPORTED_METHOD: 'Metode belum didukung',
    DISPOSED: 'Sudah didisposal',
  };
  return labels[status];
}

export function depreciationStatusTone(status: DepreciationStatus) {
  if (status === 'ACTIVE') return 'bg-blue-500/10 text-blue-700';
  if (status === 'FULLY_DEPRECIATED') return 'bg-emerald-500/10 text-emerald-700';
  if (status === 'DISPOSED' || status === 'NOT_OWNED') return 'bg-slate-500/10 text-slate-600';
  return 'bg-amber-500/10 text-amber-800';
}
