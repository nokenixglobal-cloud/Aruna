"use client";

import { useCallback, useEffect, useState } from "react";
import type { AdminDataRetentionKey, AdminDataRetentionResponse } from "../types/admin-data-retention.types";
import { getAdminDataRetention, updateAdminDataRetention } from "../services/admin-data-retention.service";

export function useAdminDataRetention() {
  const [settings, setSettings] = useState<AdminDataRetentionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setSettings(await getAdminDataRetention());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Pengaturan retensi data gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const update = useCallback(async (key: AdminDataRetentionKey, days: number) => {
    setSaving(true);
    setError("");
    try {
      await updateAdminDataRetention(key, days);
      await load();
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Kebijakan retensi gagal disimpan.");
      return false;
    } finally {
      setSaving(false);
    }
  }, [load]);

  return { settings, loading, saving, error, load, update };
}
