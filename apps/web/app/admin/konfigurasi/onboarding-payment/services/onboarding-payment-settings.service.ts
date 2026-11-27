import axios from "@/lib/axios";
import type {
  LifecycleSettingKey,
  LifecycleSettings,
  LifecycleSettingsResponse,
} from "../types/onboarding-payment-settings.types";

const API = "/system/setup-awal/settings/payment-expiry";

export async function getLifecycleSettings() {
  const response = await axios.get<LifecycleSettingsResponse>(API);
  return response.data ?? null;
}

export async function saveLifecycleSetting(key: LifecycleSettingKey, duration: number) {
  const response = await axios.put<LifecycleSettings>(API, {
    setting_key: key,
    duration,
  });
  return response.data;
}
