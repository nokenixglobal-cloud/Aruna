"use client";

import { useCallback, useEffect, useState } from "react";
import type { MutasiFormOptions } from "../types/mutasi";
import { fetchMutasiFormOptions } from "../services/mutasiService";

const emptyOptions: MutasiFormOptions = { manpower: [], jabatan: [], company: null };

export function useMutasiFormOptions() {
  const [options, setOptions] = useState(emptyOptions);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setOptions(await fetchMutasiFormOptions());
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Data karyawan dan jabatan gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  return { ...options, loading, error, reload: load };
}
