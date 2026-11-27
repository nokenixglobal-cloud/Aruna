//==================================================================================
//apps\mobile\src\features\setup-awal\company\step4-pricing\services\addon-module.service.ts
//==================================================================================

import { apiRequest } from '@/lib/api';
import { unwrapSetupList } from '../../../shared/types/setup.types';
import type { OnboardingDraft } from '../../../shared/types/setup.types';
import type { AddonModuleRecord } from '../types/addon-module.types';
import type { AddonOption, BillingPeriod, PricingAddon } from '../types/pricing.types';

export async function fetchActiveAddonModules(): Promise<AddonModuleRecord[]> {
  return unwrapSetupList(await apiRequest<any>('/master/pricing-addon'))
    .filter((item: any) => item.is_active === true && item.module_is_active !== false) as AddonModuleRecord[];
}

export function buildAddonOptions(records: AddonModuleRecord[], selectedIds: string[]): AddonOption[] {
  const ids = [...new Set(records.map((item) => String(item.addon_module_id)))];
  return ids.map((id) => {
    const rows = records.filter((item) => String(item.addon_module_id) === id);
    const monthly = rows.find((item) => String(item.billing_cycle).toUpperCase() === 'MONTHLY');
    const yearly = rows.find((item) => String(item.billing_cycle).toUpperCase() === 'YEARLY');
    return {
      id,
      name: rows[0]?.module_nama || 'Modul tambahan',
      monthlyPrice: Number(monthly?.final_price ?? monthly?.price ?? 0),
      yearlyPrice: Number(yearly?.final_price ?? yearly?.price ?? 0),
      selected: selectedIds.includes(id),
    };
  });
}

export function buildSelectedAddons(records: AddonModuleRecord[], selectedIds: string[], period: BillingPeriod): PricingAddon[] {
  const cycle = period === 'yearly' ? 'YEARLY' : 'MONTHLY';
  return selectedIds.map((id) => {
    const rows = records.filter((item) => String(item.addon_module_id) === id);
    const priceRow = rows.find((item) => String(item.billing_cycle).toUpperCase() === cycle);
    const first = rows[0];
    return { module_id: id, module_code: first?.module_kode ?? first?.module_key ?? '', module_name: first?.module_nama ?? '', billing_period: period, price: Number(priceRow?.final_price ?? priceRow?.price ?? 0) };
  }).filter((item) => item.price > 0);
}

export function restoreSelectedAddonIds(draft: OnboardingDraft): string[] {
  const saved = Array.isArray(draft.step4_addons) ? draft.step4_addons : draft.step4_pricing?.addons || [];
  return saved.map((item: any) => String(typeof item === 'object' ? item.module_id : item)).filter(Boolean);
}


