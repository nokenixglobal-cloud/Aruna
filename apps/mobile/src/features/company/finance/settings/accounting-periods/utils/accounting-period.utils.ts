import type { AccountingPeriod, AccountingPeriodUiStatus } from '../types/accounting-period.types';

export function unwrapAccountingPeriods(value: unknown): AccountingPeriod[] {
  let payload: any = value;
  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(payload)) return payload as AccountingPeriod[];
    payload = payload?.data ?? payload?.periods ?? payload?.items ?? payload?.rows;
  }
  return [];
}

export function accountingPeriodLabel(period: Pick<AccountingPeriod, 'year' | 'month' | 'label'>) {
  return period.label || new Date(Number(period.year), Number(period.month) - 1, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
}

export function accountingPeriodUiStatus(period: AccountingPeriod, activePeriod?: AccountingPeriod | null): AccountingPeriodUiStatus {
  if (period.status === 'open') return { label: 'Aktif', tone: 'active' };
  if (activePeriod && (period.year < activePeriod.year || (period.year === activePeriod.year && period.month < activePeriod.month))) return { label: 'Ditutup', tone: 'closed' };
  return { label: 'Akan datang', tone: 'future' };
}

export function sortAccountingPeriods(periods: AccountingPeriod[]) {
  return [...periods].sort((a, b) => Number(a.year) - Number(b.year) || Number(a.month) - Number(b.month));
}
