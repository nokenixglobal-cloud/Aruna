export type PosPricingScope = { contextUuid: string; contextName: string; mode: 'TENANT' | 'UNIT' };
export type PosPricingDraft = { taxEnabled: boolean; taxRate: string; serviceEnabled: boolean; serviceRate: string; discountEnabled: boolean; discountRate: string };
export const EMPTY_POS_PRICING: PosPricingDraft = { taxEnabled: false, taxRate: '0', serviceEnabled: false, serviceRate: '0', discountEnabled: false, discountRate: '0' };
