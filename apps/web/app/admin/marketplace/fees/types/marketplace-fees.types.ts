//====================================================================
//apps\web\app\admin\marketplace\fees\types\marketplace-fees.types.ts
//====================================================================

import type { LucideIcon } from "lucide-react";
import { BadgePercent, CircleDollarSign, Receipt } from "lucide-react";

export type FeeMethod = "PERCENTAGE" | "FIXED" | "COMBINED";
export type CategoryFee = { category_id: string; percentage_rate: number | string };
export type ProductCategory = { id: string; name: string };
export type FeeSettings = {
  id: number;
  is_enabled: boolean;
  calculation_method: FeeMethod;
  percentage_rate: number | string;
  fixed_amount: number | string;
  fee_payer: "SELLER";
  calculation_basis: "PRODUCT_SUBTOTAL_AFTER_DISCOUNT";
  charge_per_seller_order: boolean;
  category_rates: CategoryFee[];
  updated_at?: string;
};

export const DEFAULT_FEE_SETTINGS: FeeSettings = {
  id: 1, is_enabled: false, calculation_method: "PERCENTAGE",
  percentage_rate: 5, fixed_amount: 1250, fee_payer: "SELLER",
  calculation_basis: "PRODUCT_SUBTOTAL_AFTER_DISCOUNT",
  charge_per_seller_order: true, category_rates: [],
};

export const FEE_METHODS: { value: FeeMethod; title: string; description: string; icon: LucideIcon }[] = [
  { value: "PERCENTAGE", title: "Persentase", description: "Contoh: 5% dari Rp250.000 = Rp12.500.", icon: BadgePercent },
  { value: "FIXED", title: "Nominal tetap", description: "Nominal sama untuk setiap pesanan penjual.", icon: CircleDollarSign },
  { value: "COMBINED", title: "Gabungan", description: "Persentase subtotal ditambah nominal tetap.", icon: Receipt },
];

export const formatMoney = (value: number) => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0,
}).format(Number.isFinite(value) ? value : 0);

export function calculateFee(settings: FeeSettings, subtotal: number) {
  if (!settings.is_enabled) return 0;
  const rate = Number(settings.percentage_rate) || 0;
  const fixed = Number(settings.fixed_amount) || 0;
  return Math.round(
    (settings.calculation_method === "FIXED" ? 0 : subtotal * rate / 100) +
    (settings.calculation_method === "PERCENTAGE" ? 0 : fixed),
  );
}
