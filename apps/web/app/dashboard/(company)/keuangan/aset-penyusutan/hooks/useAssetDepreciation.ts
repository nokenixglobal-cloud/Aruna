'use client';

import { useCallback, useEffect, useState } from 'react';
import { getAssetDepreciation } from '../services/asset-depreciation.service';
import type { AssetDepreciationResponse } from '../types/asset-depreciation.types';
import { getCurrentDepreciationPeriod } from '../utils/asset-depreciation.utils';

export function useAssetDepreciation() {
  const [period, setPeriod] = useState(getCurrentDepreciationPeriod);
  const [data, setData] = useState<AssetDepreciationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) return;
    setLoading(true);
    setError('');
    setData(null);
    try {
      setData(await getAssetDepreciation(period));
    } catch (cause) {
      const responseMessage = (cause as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
      setError(Array.isArray(responseMessage)
        ? responseMessage.join(', ')
        : responseMessage || (cause instanceof Error ? cause.message : 'Data penyusutan gagal dimuat.'));
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => { void reload(); }, [reload]);

  return { period, setPeriod, data, loading, error, reload };
}
