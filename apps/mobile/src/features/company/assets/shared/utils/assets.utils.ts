import type { AssetRecord } from '../types/assets.types';

export function unwrapAssetRows(value: any): AssetRecord[] {
  const candidates = [value, value?.data, value?.data?.data, value?.items, value?.data?.items, value?.assets, value?.data?.assets, value?.rows, value?.data?.rows];
  return candidates.find(Array.isArray) ?? [];
}

export function assetName(row: AssetRecord) {
  return String(row.nama_aset || row.asset_name || row.name || 'Aset');
}

export function assetMoney(value: unknown) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(value) || 0);
}

export function assetDate(value?: string | null) {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

export function assetStatusLabel(value?: string | null) {
  return String(value || 'Tercatat').replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toLocaleUpperCase('id-ID'));
}
