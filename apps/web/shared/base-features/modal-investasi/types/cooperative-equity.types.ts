import type { EquityItem } from './equity.types';

export type CooperativeEquityTransaction = EquityItem;

export interface CooperativeEquityTotals {
  principal: number;
  mandatory: number;
  voluntary: number;
  total: number;
}
