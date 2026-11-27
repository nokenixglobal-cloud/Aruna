//====================================================================
//apps\web\app\admin\marketplace\fees\services\marketplace-fees.service.ts
//====================================================================

import type { FeeSettings, ProductCategory } from "../types/marketplace-fees.types";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "").replace(/\/api$/, "");
const SETTINGS_URL = API + "/api/marketplace/admin-fees";

async function parse<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(body?.message) ? body.message.join(", ") : body?.message;
    throw new Error(message || "Permintaan gagal (" + response.status + ").");
  }
  return (body?.data ?? body) as T;
}

export async function loadFeeSettings() {
  return parse<FeeSettings>(await fetch(SETTINGS_URL, { credentials: "include", cache: "no-store" }));
}

export async function loadFeeCategories(): Promise<ProductCategory[]> {
  const response = await fetch(API + "/api/master/product-categories", { credentials: "include", cache: "no-store" });
  if (!response.ok) return [];
  const result = await response.json().catch(() => []);
  const rows = Array.isArray(result) ? result : result?.data;
  return Array.isArray(rows) ? rows : [];
}

export async function persistFeeSettings(settings: FeeSettings) {
  return parse<FeeSettings>(await fetch(SETTINGS_URL, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      is_enabled: settings.is_enabled,
      calculation_method: settings.calculation_method,
      percentage_rate: Number(settings.percentage_rate) || 0,
      fixed_amount: Number(settings.fixed_amount) || 0,
      charge_per_seller_order: settings.charge_per_seller_order,
      category_rates: settings.category_rates,
    }),
  }));
}
