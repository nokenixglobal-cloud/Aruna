"use client";

import { useCallback, useEffect, useState } from "react";
import type { AssetDisposal, DisposalAsset } from "../types/asset-disposal";
import { fetchAssetDisposals, fetchDisposalAssets } from "../services/asset-disposal.service";

export function useAssetDisposals() {
  const [disposals, setDisposals] = useState<AssetDisposal[]>([]);
  const [assets, setAssets] = useState<DisposalAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [disposalRows, assetRows] = await Promise.all([fetchAssetDisposals(), fetchDisposalAssets()]);
      setDisposals(disposalRows);
      setAssets(assetRows);
    } catch (cause: any) {
      const message = cause?.response?.data?.message;
      setError(Array.isArray(message) ? message.join(" ") : message || "Data disposal aset belum dapat dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  return { disposals, assets, loading, error, reload };
}
