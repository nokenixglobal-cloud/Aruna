"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getLifecycleSettings,
  saveLifecycleSetting,
} from "../services/onboarding-payment-settings.service";
import type {
  LifecycleSettingKey,
  LifecycleSettings,
} from "../types/onboarding-payment-settings.types";

export default function useOnboardingPaymentSettings() {
  const [settings, setSettings] = useState<LifecycleSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setSettings(await getLifecycleSettings());
    } catch (cause: any) {
      setError(cause?.response?.data?.message || cause?.message || "Pengaturan belum dapat dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const save = useCallback(async (key: LifecycleSettingKey, duration: number) => {
    const graceSetting = key.endsWith("_payment_grace_days");
    const daySetting = key === "payment_expiry_days" || key === "tenant_payment_expiry_days" || graceSetting;
    const maxDuration = daySetting ? 3650 : 120;
    const minDuration = graceSetting ? 0 : 1;
    if (!Number.isInteger(duration) || duration < minDuration || duration > maxDuration) return false;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      setSettings(await saveLifecycleSetting(key, duration));
      setNotice("Aturan masa berlaku berhasil disimpan.");
      return true;
    } catch (cause: any) {
      setError(cause?.response?.data?.message || cause?.message || "Pengaturan gagal disimpan.");
      return false;
    } finally {
      setSaving(false);
    }
  }, []);

  return { settings, loading, saving, error, notice, save, reload: load, clearFeedback: () => { setError(""); setNotice(""); } };
}
