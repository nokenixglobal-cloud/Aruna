export type UnitPaymentScope = { contextUuid: string; contextName: string; mode: 'TENANT' | 'UNIT' };
export type UnitPaymentRecord = { id: string; name: string; detail: string };
export type UnitPayments = { unitName: string; accounts: UnitPaymentRecord[]; methods: UnitPaymentRecord[] };
