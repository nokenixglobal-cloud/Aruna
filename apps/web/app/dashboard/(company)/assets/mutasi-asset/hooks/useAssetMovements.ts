"use client";

import { useCallback, useEffect, useState } from "react";
import { getAssetMovements, getAssetMovementOptions } from "../services/asset-movement.service";
import type { AssetMovementAssetOption, AssetMovementLocationOption, AssetMovementRow } from "../types/asset-movement";

export function useAssetMovements() {
  const [assets, setAssets] = useState<AssetMovementAssetOption[]>([]);
  const [locations, setLocations] = useState<AssetMovementLocationOption[]>([]);
  const [movements, setMovements] = useState<AssetMovementRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => setReloadKey((value) => value + 1), []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const [options, rows] = await Promise.all([getAssetMovementOptions(), getAssetMovements()]);
        if (!active) return;
        setAssets(options.assets);
        setLocations(options.locations);
        setMovements(rows);
      } catch (cause) {
        console.error("LOAD ASSET MOVEMENTS ERROR", cause);
        if (active) setError("Data mutasi belum dapat dimuat. Periksa koneksi lalu coba lagi.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [reloadKey]);

  return { assets, locations, movements, loading, error, reload };
}

export function useAssetMovementOptions() {
  const [assets, setAssets] = useState<AssetMovementAssetOption[]>([]);
  const [locations, setLocations] = useState<AssetMovementLocationOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const reload = useCallback(() => setReloadKey((value) => value + 1), []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const result = await getAssetMovementOptions();
        if (!active) return;
        setAssets(result.assets);
        setLocations(result.locations);
      } catch (cause) {
        console.error("LOAD ASSET MOVEMENT OPTIONS ERROR", cause);
        if (active) setError("Pilihan aset atau lokasi belum dapat dimuat.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [reloadKey]);

  return { assets, locations, loading, error, reload };
}
