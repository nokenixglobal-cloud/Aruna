import { saveAssetRequest } from '../../shared/services/assets.service';
import type { AssetPicHandover } from '../types/asset-pic.types';
export function handoverAssetPic(token: string, input: AssetPicHandover) { return saveAssetRequest('/assets/assets-pic', token, 'POST', input); }
