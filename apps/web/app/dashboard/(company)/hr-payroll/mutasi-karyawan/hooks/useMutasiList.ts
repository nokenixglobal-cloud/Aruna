"use client";

import { useCallback, useEffect, useState } from "react";
import type { MutasiRecord } from "../types/mutasi";
import { fetchMutasiList } from "../services/mutasiService";

export function useMutasiList() {
  const [data, setData] = useState<MutasiRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      setData(await fetchMutasiList());
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Data mutasi gagal dimuat.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  return { data, loading, refreshing, error, refresh: () => load(true), reload: () => load() };
}
