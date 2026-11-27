'use client';

import { useCallback, useEffect, useState } from 'react';
import { fetchAssetsDashboard } from '../services/assets.service';
import type { AssetsDashboardData } from '../types/assets.types';

const EMPTY: AssetsDashboardData = { assets: [], movements: [], disposals: [] };

export function useAssetsDashboard(enabled: boolean | null) {
  const [data, setData] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const reload = useCallback(async () => {
    if (enabled === null) return;
    if (!enabled) { setLoading(false); return; }
    setLoading(true);
    setError('');
    try { setData(await fetchAssetsDashboard()); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Ringkasan aset gagal dimuat.'); }
    finally { setLoading(false); }
  }, [enabled]);
  useEffect(() => { void reload(); }, [reload]);
  return { ...data, loading, error, reload };
}
