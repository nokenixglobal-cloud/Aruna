import { saveAssetRequest } from '../../shared/services/assets.service';
import type { AssetDisposalRequest } from '../types/asset-disposal.types';
export function createAssetDisposal(token: string, request: AssetDisposalRequest) { return saveAssetRequest('/assets/disposals', token, 'POST', request); }
