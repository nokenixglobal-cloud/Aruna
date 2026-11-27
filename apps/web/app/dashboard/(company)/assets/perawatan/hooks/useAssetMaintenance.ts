"use client";

import { useCallback, useEffect, useState } from "react";
import type { AssetMaintenance, MaintenanceAsset } from "../types/asset-maintenance.types";
import { fetchAssetMaintenance, fetchMaintenanceAssets } from "../services/asset-maintenance.service";
import { maintenanceErrorMessage } from "../utils/asset-maintenance.utils";

export function useAssetMaintenance() {
  const [rows, setRows] = useState<AssetMaintenance[]>([]);
  const [assets, setAssets] = useState<MaintenanceAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const [maintenanceRows, assetRows] = await Promise.all([fetchAssetMaintenance(), fetchMaintenanceAssets()]);
      setRows(maintenanceRows); setAssets(assetRows);
    } catch (cause) {
      setError(maintenanceErrorMessage(cause, "Data perawatan aset belum dapat dimuat."));
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void reload(); }, [reload]);
  return { rows, assets, loading, error, reload };
}
