import { saveAssetRequest } from '../../shared/services/assets.service';
import type { AssetRecord } from '../../shared/types/assets.types';
import type { AssetConditionUpdate } from '../types/asset-condition-location.types';
export function updateAssetCondition(token: string, current: AssetRecord, input: AssetConditionUpdate) { return saveAssetRequest(`/assets/company-assets/${input.assetId}`, token, 'PATCH', { ...current, kondisi_id: input.kondisiId, location_id: input.locationId }); }
