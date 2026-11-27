import axios from '@/lib/axios';
import type { AssetsDashboardData } from '../types/assets.types';
import { unwrapAssetRows } from '../utils/assets.utils';

export async function fetchAssetsDashboard(): Promise<AssetsDashboardData> {
  const [assets, movements, disposals] = await Promise.all([
    axios.get('/assets/company-assets'),
    axios.get('/assets/location-history'),
    axios.get('/assets/disposals'),
  ]);
  return { assets: unwrapAssetRows(assets.data), movements: unwrapAssetRows(movements.data), disposals: unwrapAssetRows(disposals.data) };
}
