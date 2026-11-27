import type { CompanyCapitalFormData } from '../types/company-capital.types';

export function isCompanyCapitalFormComplete(form: CompanyCapitalFormData): boolean {
  return Boolean(
    form.transactionDate &&
      form.cashAccountId &&
      form.partyId &&
      Number(form.nominal) > 0,
  );
}
