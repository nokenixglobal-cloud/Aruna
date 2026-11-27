import type { ModalInvestasiSourceType } from '../types/modal-investasi.types';

export function unwrapEquityList<T>(response: any): T[] {
  const data = response?.data?.data ?? response?.data ?? response;
  return Array.isArray(data) ? data : Array.isArray(data?.rows) ? data.rows : [];
}

export function formatEquityCurrency(value: number) { return `Rp ${Math.round(Number(value) || 0).toLocaleString('id-ID')}`; }
export function formatEquityAmountInput(value: string | number) { const digits = String(value ?? '').replace(/\D/g, ''); return digits ? Number(digits).toLocaleString('id-ID') : ''; }
export function formatEquityDate(value?: string) { if (!value) return '-'; const date = new Date(`${String(value).slice(0, 10)}T00:00:00`); return Number.isNaN(date.getTime()) ? String(value) : new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(date); }

const SOURCE_LABELS: Record<ModalInvestasiSourceType, string> = { OPENING_CAPITAL: 'Modal Awal', CAPITAL_ADDITION: 'Tambahan Modal', OWNER_INVESTMENT: 'Investasi Pemilik', MEMBER_EQUITY: 'Ekuitas Anggota', IURAN_POKOK: 'Simpanan Pokok', IURAN_WAJIB: 'Simpanan Wajib', IURAN_SUKARELA: 'Simpanan Sukarela', SHU_DITAHAN: 'SHU Ditahan', HIBAH: 'Hibah', MODAL_PENYERTAAN: 'Modal Penyertaan' };
export function sourceTypeLabel(value?: string) { return value && value in SOURCE_LABELS ? SOURCE_LABELS[value as ModalInvestasiSourceType] : 'Transaksi Modal'; }
