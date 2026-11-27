//======================================================
// apps\web\shared\unit-features\penjualan\hooks\usePosSettings.ts
//======================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import SettingsService from "../services/settings.service";
import type { PosSettings } from "../types/settings";
import type { PenjualanMode } from "../pages/PenjualanPage";

//======================================================
// DEFAULT
//======================================================

const DEFAULT_SETTINGS: PosSettings = {
  taxRate: 0,
  serviceRate: 0,
  defaultDiscount: 0,
};

//======================================================
// PROPS
//======================================================

interface UsePosSettingsProps {
  mode: PenjualanMode;
  entityId: string;
}

//======================================================
// HOOK
//======================================================

export default function usePosSettings({
  mode,
  entityId,
}: UsePosSettingsProps) {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] =
    useState<PosSettings>(DEFAULT_SETTINGS);
  const [error, setError] =
    useState<string | null>(null);

  //====================================================
  // LOAD SETTINGS
  //====================================================

  const loadSettings = useCallback(async () => {
    if (!entityId) {
      setSettings(DEFAULT_SETTINGS);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const result =
        await SettingsService.getPosSettings(
          entityId,
          mode,
        );

      setSettings(result);
    } catch (err: any) {
      console.error(err);

      setError(
        err?.message ??
          "Gagal memuat pengaturan POS.",
      );
      setSettings(DEFAULT_SETTINGS);
    } finally {
      setLoading(false);
    }
  }, [entityId, mode]);

  //====================================================
  // EFFECT
  //====================================================

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  //====================================================
  // RETURN
  //====================================================

  return {
    loading,
    error,
    settings,
    reload: loadSettings,
  };
}