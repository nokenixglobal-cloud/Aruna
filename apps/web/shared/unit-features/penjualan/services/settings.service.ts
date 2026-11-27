//==================================================================
// apps\web\shared\unit-features\penjualan\services\settings.service.ts
//==================================================================

import type { PosSettings } from "../types/settings";
import type { PenjualanMode } from "../pages/PenjualanPage";

//==================================================================
// SERVICE
//==================================================================

export default class SettingsService {
  static async getPosSettings(
    entityId: string,
    mode: PenjualanMode,
  ): Promise<PosSettings> {
    if (!entityId) {
      return {
        taxRate: 0,
        serviceRate: 0,
        defaultDiscount: 0,
      };
    }

    const params = new URLSearchParams();

    params.set("mode", mode);

    const response = await fetch(
      `/api/seller/${entityId}/settings/pos-pricing?${params.toString()}`,
      {
        credentials: "include",
      },
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result?.message ||
          "Gagal memuat pengaturan POS.",
      );
    }

    return {
      taxRate: Number(
        result?.tax_rate ?? 0,
      ),
      serviceRate: Number(
        result?.service_rate ?? 0,
      ),
      defaultDiscount: Number(
        result?.default_discount ?? 0,
      ),
    };
  }
}