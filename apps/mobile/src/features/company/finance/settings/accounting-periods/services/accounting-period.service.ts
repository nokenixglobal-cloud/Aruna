import { apiRequest } from '@/lib/api';
import type { AccountingPeriod } from '../types/accounting-period.types';
import { unwrapAccountingPeriods } from '../utils/accounting-period.utils';

export async function fetchAccountingPeriods(token: string) {
  const response = await apiRequest<unknown>('/pengaturan/periode', token);
  return unwrapAccountingPeriods(response);
}

export async function generateAccountingPeriod(token: string) {
  return apiRequest('/pengaturan/periode/generate', token, { method: 'POST' });
}

export async function closeAccountingPeriod(token: string, periodId: string) {
  return apiRequest(`/pengaturan/periode/${encodeURIComponent(periodId)}/close`, token, { method: 'PATCH' });
}
