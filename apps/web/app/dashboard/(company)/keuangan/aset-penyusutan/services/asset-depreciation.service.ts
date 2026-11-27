import axios from '@/lib/axios';
import type { AssetDepreciationResponse } from '../types/asset-depreciation.types';

export async function getAssetDepreciation(period: string): Promise<AssetDepreciationResponse> {
  const response = await axios.get('/company/accounting/asset-depreciation', { params: { period } });
  const data = response.data?.data ?? response.data;

  return {
    period: data?.period ?? period,
    period_start: data?.period_start ?? `${period}-01`,
    period_end: data?.period_end ?? `${period}-01`,
    method_basis: data?.method_basis ?? '',
    summary: data?.summary ?? {
      asset_count: 0,
      excluded_count: 0,
      period_depreciation: 0,
      annual_depreciation: 0,
      accumulated_depreciation: 0,
      book_value: 0,
    },
    rows: Array.isArray(data?.rows) ? data.rows : [],
  };
}
