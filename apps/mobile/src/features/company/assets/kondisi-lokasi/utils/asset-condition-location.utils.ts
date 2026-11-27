import type { AssetRecord } from '../../shared/types/assets.types';
export function filterAssetsByCondition(rows: AssetRecord[], conditionId: string) { return conditionId === 'semua' ? rows : rows.filter((asset) => String(asset.kondisi_id || asset.kondisi?.id || '') === conditionId); }
