export type CustomerTypeScope = { contextUuid: string; contextName: string; mode: 'TENANT' | 'UNIT'; companyId?: string | null };
export type CustomerTypeRecord = {
  id: string; name: string; code: string; description: string; defaultDiscount: number; creditLimit: number; paymentTerm: number; isActive: boolean;
  tenantId: string | null; companyId: string | null; unitUuid: string | null; unitName: string | null; unitCode: string | null;
};
export type CustomerTypeDraft = { name: string; code: string; description: string; defaultDiscount: string; creditLimit: string; paymentTerm: string; isActive: boolean };
export const EMPTY_CUSTOMER_TYPE_DRAFT: CustomerTypeDraft = { name: '', code: '', description: '', defaultDiscount: '', creditLimit: '', paymentTerm: '', isActive: true };
