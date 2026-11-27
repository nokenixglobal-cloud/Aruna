import type { EquityItem } from '../types/equity.types';
import type { CooperativeEquityTotals } from '../types/cooperative-equity.types';

export function calculateCooperativeEquityTotals(items: EquityItem[]): CooperativeEquityTotals {
  const sum = (sourceType: EquityItem['sourceType']) => items
    .filter((item) => item.sourceType === sourceType)
    .reduce((total, item) => total + Number(item.amountIn || 0), 0);
  const principal = sum('IURAN_POKOK');
  const mandatory = sum('IURAN_WAJIB');
  const voluntary = sum('IURAN_SUKARELA');
  return { principal, mandatory, voluntary, total: principal + mandatory + voluntary };
}
