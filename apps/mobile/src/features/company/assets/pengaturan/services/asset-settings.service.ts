import { deleteAssetRequest, saveAssetRequest } from '../../shared/services/assets.service';
import type { AssetReferenceInput, AssetReferenceKind } from '../types/asset-settings.types';
export const assetReferencePath = (kind: AssetReferenceKind) => ({ kategori:'asset-categories', lokasi:'asset-locations', kondisi:'asset-conditions', status:'asset-status' }[kind]);
export function createAssetReference(token: string, kind: AssetReferenceKind, input: AssetReferenceInput) { return saveAssetRequest(`/assets/${assetReferencePath(kind)}`, token, 'POST', input); }
export function removeAssetReference(token: string, kind: AssetReferenceKind, id: string) { return deleteAssetRequest(`/assets/${assetReferencePath(kind)}/${id}`, token); }
