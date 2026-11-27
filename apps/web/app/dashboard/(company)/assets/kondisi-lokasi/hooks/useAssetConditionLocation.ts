"use client";

import { useCallback, useEffect, useState } from "react";
import { getCompanyAssets } from "../services/asset-condition-location.service";
import type { CompanyAssetRow } from "../types/asset-condition-location";

export function useAssetConditionLocation() {
  const [assets, setAssets] = useState<CompanyAssetRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => setReloadKey((current) => current + 1), []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const rows = await getCompanyAssets();
        if (active) setAssets(rows);
      } catch (cause) {
        console.error("LOAD ASSET CONDITION LOCATION ERROR", cause);
        if (active) setError("Data aset belum dapat dimuat. Periksa koneksi lalu coba lagi.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [reloadKey]);

  return { assets, loading, error, reload };
}
