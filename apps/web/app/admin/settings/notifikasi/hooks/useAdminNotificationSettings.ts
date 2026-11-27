"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  AdminNotificationSettingsResponse,
  AdminNotificationSourceKey,
  AdminNotificationSourceSetting,
} from "../types/admin-notification-settings.types";
import {
  getAdminNotificationSettings,
  setAdminNotificationSource,
  setAdminNotificationSoundPreference,
} from "../services/admin-notification-settings.service";
import type { AdminNotificationSoundType } from "../../../components/admin-notification-sound";

export function useAdminNotificationSettings() {
  const [settings, setSettings] = useState<AdminNotificationSettingsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<AdminNotificationSourceKey | null>(null);
  const [savingSound, setSavingSound] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setSettings(await getAdminNotificationSettings());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Pengaturan notifikasi gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const update = useCallback(async (source: AdminNotificationSourceSetting, enabled: boolean) => {
    setSavingKey(source.key);
    setError("");
    try {
      await setAdminNotificationSource(source.key, enabled);
      setSettings((current) => current ? {
        ...current,
        data: current.data.map((item) => item.key === source.key ? { ...item, is_enabled: enabled } : item),
      } : current);
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Pengaturan notifikasi gagal disimpan.");
      return false;
    } finally {
      setSavingKey(null);
    }
  }, []);

  const updateSound = useCallback(async (enabled: boolean, type: AdminNotificationSoundType) => {
    setSavingSound(true);
    setError("");
    try {
      await setAdminNotificationSoundPreference(enabled, type);
      setSettings((current) => current ? {
        ...current,
        notification_sound: { enabled, type },
      } : current);
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Preferensi suara notifikasi gagal disimpan.");
      return false;
    } finally {
      setSavingSound(false);
    }
  }, []);

  return { settings, loading, savingKey, savingSound, error, load, update, updateSound };
}
