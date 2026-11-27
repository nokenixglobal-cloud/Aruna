//===============================================================
//apps\web\app\admin\marketplace\fees\hooks\useMarketplaceFees.ts
//===============================================================

"use client";

import { useCallback, useEffect, useState } from "react";
import { DEFAULT_FEE_SETTINGS, type FeeSettings, type ProductCategory } from "../types/marketplace-fees.types";
import { loadFeeCategories, loadFeeSettings, persistFeeSettings } from "../services/marketplace-fees.service";

export default function useMarketplaceFees() {
  const [settings, setSettings] = useState<FeeSettings>(DEFAULT_FEE_SETTINGS);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [data, rows] = await Promise.all([loadFeeSettings(), loadFeeCategories().catch(() => [])]);
      setSettings({ ...DEFAULT_FEE_SETTINGS, ...data, category_rates: Array.isArray(data?.category_rates) ? data.category_rates : [] });
      setCategories(rows);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Pengaturan gagal dimuat.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const update = useCallback(<K extends keyof FeeSettings>(key: K, value: FeeSettings[K]) => {
    setSettings((current) => ({ ...current, [key]: value }));
    setError(""); setSuccess("");
  }, []);

  const save = useCallback(async () => {
    setSaving(true); setError(""); setSuccess("");
    try {
      const data = await persistFeeSettings(settings);
      setSettings({ ...DEFAULT_FEE_SETTINGS, ...data, category_rates: Array.isArray(data?.category_rates) ? data.category_rates : [] });
      setSuccess("Pengaturan biaya admin berhasil disimpan.");
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Pengaturan gagal disimpan.");
      return false;
    } finally { setSaving(false); }
  }, [settings]);

  return { settings, categories, loading, saving, error, success, update, save };
}
