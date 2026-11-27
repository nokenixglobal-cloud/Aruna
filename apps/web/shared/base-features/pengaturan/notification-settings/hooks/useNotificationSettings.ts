//==============================================================================
//apps\web\shared\base-features\pengaturan\notification-settings\hooks\useNotificationSettings.ts
//==============================================================================
"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  BusinessNotificationSettingsResponse,
  BusinessNotificationSource,
  BusinessNotificationSourceKey,
  NotificationSettingsScope,
} from "../types/notification-settings.types";
import {
  getBusinessNotificationSettings,
  updateBusinessNotificationSetting,
} from "../services/notification-settings.service";

export function useNotificationSettings(scope: NotificationSettingsScope, contextId?: string) {
  const [settings, setSettings] = useState<BusinessNotificationSettingsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<BusinessNotificationSourceKey | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (scope === "tenant" && !contextId) return;
    setLoading(true);
    setError("");
    try {
      setSettings(await getBusinessNotificationSettings(scope, contextId));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Pengaturan notifikasi gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, [scope, contextId]);

  useEffect(() => { void load(); }, [load]);

  const update = useCallback(async (source: BusinessNotificationSource, enabled: boolean) => {
    setSavingKey(source.key);
    setError("");
    try {
      await updateBusinessNotificationSetting({ scope, contextId, sourceKey: source.key, enabled });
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
  }, [scope, contextId]);

  return { settings, loading, savingKey, error, load, update };
}
