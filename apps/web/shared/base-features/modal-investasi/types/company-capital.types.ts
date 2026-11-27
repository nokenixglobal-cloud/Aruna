import type { ModalInvestasiOption } from './equity.types';

export type CompanyCapitalSourceType =
  | 'OPENING_CAPITAL'
  | 'CAPITAL_ADDITION'
  | 'OWNER_INVESTMENT';

export interface CompanyCapitalFormData {
  transactionDate: string;
  sourceType: CompanyCapitalSourceType;
  cashAccountId: string;
  partyId: string;
  nominal: number;
  description: string;
}

export interface CreateCompanyCapitalPayload {
  transaction_date: string;
  cash_account_id: string;
  source_type: CompanyCapitalSourceType;
  amount: number;
  party_id?: string;
  description?: string;
}

export type CompanyCapitalOption = ModalInvestasiOption;
