"use client";

import { useCallback, useEffect, useState } from "react";
import type { MutasiPlacementOption } from "../types/mutasi";
import { fetchMutasiPlacements } from "../services/mutasiService";

export function useMutasiPlacementOptions(jabatanId: string) {
  const [result, setResult] = useState<{ jabatanId: string; rows: MutasiPlacementOption[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<{ jabatanId: string; message: string } | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    if (!jabatanId) {
      setLoading(false);
      setLoadError(null);
      return;
    }

    setLoading(true);
    setLoadError(null);
    fetchMutasiPlacements(jabatanId)
      .then((rows) => { if (active) setResult({ jabatanId, rows }); })
      .catch((requestError) => {
        if (!active) return;
        setResult({ jabatanId, rows: [] });
        setLoadError({
          jabatanId,
          message: requestError instanceof Error
            ? requestError.message
            : "Penempatan untuk jabatan ini gagal dimuat.",
        });
      })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [jabatanId, reloadKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);
  return {
    placements: result?.jabatanId === jabatanId ? result.rows : [],
    loading: Boolean(jabatanId) && (loading || result?.jabatanId !== jabatanId),
    error: loadError?.jabatanId === jabatanId ? loadError.message : null,
    reload,
  };
}
