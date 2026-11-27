export type PaymentMethodScope = { contextUuid: string; contextName: string };
export type PaymentMethodTypeOption = { value: string; label: string };
export type PaymentMethodRecord = { id: string; name: string; type: string; description: string; isActive: boolean; tenantId: string | null; companyId: string | null; unitUuids: string[] };
export type PaymentMethodDraft = { name: string; type: string; description: string };
export type PaymentMethodAction = 'toggle' | 'delete';
export const EMPTY_PAYMENT_METHOD_DRAFT: PaymentMethodDraft = { name: '', type: '', description: '' };
