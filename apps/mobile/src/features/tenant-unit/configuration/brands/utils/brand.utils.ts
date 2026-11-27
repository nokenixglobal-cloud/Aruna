//==============================================================================
//apps\mobile\src\features\tenant-unit\configuration\brands\utils\brand.utils.ts
//==============================================================================
import type { BrandDraft, BrandRecord } from '../types/brand.types';

export function normalizeBrandRows(response: unknown): BrandRecord[] {
  const value = response as any;
  const rows = Array.isArray(value) ? value : Array.isArray(value?.data) ? value.data : Array.isArray(value?.items) ? value.items : [];
  return rows.map((row: any, index: number) => ({
    id: String(row?.id ?? row?.uuid ?? row?.kode ?? `brand-${index}`),
    name: String(row?.name ?? row?.brand_name ?? '').trim() || 'Tanpa nama',
    kode: String(row?.kode ?? row?.code ?? '').trim(),
    description: String(row?.description ?? row?.deskripsi ?? '').trim(),
    isActive: row?.is_active ?? row?.isActive ?? true,
    isCustom: Boolean(row?.is_custom ?? row?.isCustom),
    isDefault: Boolean(row?.is_default ?? row?.isDefault),
    masterBrandId: row?.master_brand_id == null ? null : String(row.master_brand_id),
    raw: row,
  }));
}

export function brandDraftFromRecord(record: BrandRecord): BrandDraft {
  return { name: record.name, kode: record.kode, description: record.description };
}

export function hasMasterBrandConfiguration(records: BrandRecord[]) {
  return records.some((record) => Boolean(record.masterBrandId));
}
