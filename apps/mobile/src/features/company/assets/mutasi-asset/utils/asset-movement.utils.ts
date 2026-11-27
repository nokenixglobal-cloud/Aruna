import type { AssetMovementKind } from '../types/asset-movement.types';
export function isAssetMovementValid(assetId: string, destinationId: string, kind: AssetMovementKind) { return Boolean(assetId && destinationId && (kind === 'lokasi' || kind === 'pic')); }
