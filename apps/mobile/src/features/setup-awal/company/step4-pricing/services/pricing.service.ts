//=============================================================================
//apps\mobile\src\features\setup-awal\company\step4-pricing\services\pricing.service.ts
//=============================================================================

import { apiRequest } from '@/lib/api';
import { unwrapSetupList } from '../../../shared/types/setup.types';
import type { OnboardingDraft } from '../../../shared/types/setup.types';
import type { PricingLine, PricingRecord } from '../types/pricing.types';

export async function fetchSetupPricing(): Promise<PricingRecord[]> {
  return unwrapSetupList(await apiRequest<any>('/master/pricing-bidang-usaha')) as PricingRecord[];
}

export type CompanyTypePricingRecord = {
  company_type_id: string;
  billing_cycle?: string;
  price?: number | string | null;
  final_price?: number | string | null;
  is_active?: boolean;
};

export async function fetchCompanyTypePricing(companyTypeIdOrCode: string): Promise<{ name: string; records: CompanyTypePricingRecord[] }> {
  const [typeResponse, priceResponse] = await Promise.all([
    apiRequest<any>('/master/public/company-types'),
    apiRequest<any>('/master/pricing-company-types'),
  ]);
  const companyType = unwrapSetupList(typeResponse).find((item: any) =>
    String(item.id) === companyTypeIdOrCode || String(item.kode) === companyTypeIdOrCode,
  );
  if (!companyType) throw new Error('Company Type yang dipilih tidak ditemukan.');
  const records = unwrapSetupList(priceResponse)
    .filter((item: CompanyTypePricingRecord) => item.company_type_id === companyType.id && item.is_active !== false) as CompanyTypePricingRecord[];
  return { name: companyType.nama || companyType.kode, records };
}

export function buildPricingLines(draft: OnboardingDraft, fields: any[], prices: PricingRecord[], selectedPeriod?: string): PricingLine[] {
  const period = selectedPeriod || draft.subscription_billing_period || draft.step4_pricing?.billing_period || 'monthly';
  return (draft.step2_bidang_usaha || []).map((id) => {
    const field = fields.find((item) => String(item.id) === id);
    const price = prices.find((row) => String(row.bidang_usaha_id) === id && String(row.billing_cycle || '').toLowerCase() === period);
    const unitCount = draft.step3_units?.[id]?.length ?? 0;
    const pricePerUnit = Number(price?.final_price ?? price?.price ?? 0);
    return {
      id,
      name: field?.nama || field?.name || 'Bidang usaha',
      unitCount,
      pricePerUnit,
      discountRp: Number(price?.discount_rp ?? 0),
      discountPct: Number(price?.discount_pct ?? 0),
      subtotal: pricePerUnit * unitCount,
    };
  });
}


