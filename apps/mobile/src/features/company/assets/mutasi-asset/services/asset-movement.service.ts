import { saveAssetRequest } from '../../shared/services/assets.service';
import type { AssetMovementKind, AssetMovementRequest } from '../types/asset-movement.types';
export function createAssetMovement(token: string, kind: AssetMovementKind, request: AssetMovementRequest) { return saveAssetRequest(kind === 'lokasi' ? '/assets/location-history' : '/assets/assets-pic', token, 'POST', request); }
