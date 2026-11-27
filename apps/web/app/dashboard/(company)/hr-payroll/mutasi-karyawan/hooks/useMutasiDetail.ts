"use client";

import { useCallback, useEffect, useState } from "react";
import type { MutasiDetail } from "../types/mutasi";
import { fetchMutasiDetail } from "../services/mutasiService";

export function useMutasiDetail(id: string) {
  const [data, setData] = useState<MutasiDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    if (!id) return;
    setLoading(true);
    setError(null);
    fetchMutasiDetail(id)
      .then((result) => { if (active) setData(result); })
      .catch((requestError) => {
        if (active) setError(requestError instanceof Error ? requestError.message : "Detail mutasi gagal dimuat.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, reloadKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);
  return { data, loading, error, reload };
}
