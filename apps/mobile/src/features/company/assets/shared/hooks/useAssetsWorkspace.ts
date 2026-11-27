import { useCallback, useEffect, useState } from 'react';
import { fetchAssetsDashboardData } from '../services/assets.service';
import type { AssetsDashboardData } from '../types/assets.types';

export const EMPTY_ASSETS_DATA: AssetsDashboardData = { assets: [], movements: [], disposals: [], pics: [], locations: [], conditions: [], statuses: [], categories: [], manpower: [], warnings: [] };

export function useAssetsWorkspace(token?: string | null) {
  const [data, setData] = useState(EMPTY_ASSETS_DATA);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const reload = useCallback(async (refresh = false) => {
    if (!token) { setLoading(false); return; }
    refresh ? setRefreshing(true) : setLoading(true);
    setError('');
    try { setData(await fetchAssetsDashboardData(token)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Data aset gagal dimuat.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [token]);

  useEffect(() => { void reload(); }, [reload]);

  return { data, setData, loading, refreshing, saving, setSaving, error, setError, reload };
}
