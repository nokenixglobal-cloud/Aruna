//========================================================================
//apps\mobile\src\features\setup-awal\company\step4-pricing\types\pricing.types.ts
//========================================================================

import type { BillingPeriod, SetupOption } from '../../../shared/types/setup.types';
export type { BillingPeriod };
export type PricingRecord = SetupOption & { bidang_usaha_id: string | number; billing_cycle?: string; price?: number | string; final_price?: number | string; discount_rp?: number | string; discount_pct?: number | string };
export type PricingLine = { id: string; name: string; unitCount: number; pricePerUnit: number; discountRp: number; discountPct: number; subtotal: number };
export type PricingAddon = { module_id: string; module_code: string; module_name: string; billing_period: BillingPeriod; price: number };
export type AddonOption = { id: string; name: string; monthlyPrice: number; yearlyPrice: number; selected: boolean };


