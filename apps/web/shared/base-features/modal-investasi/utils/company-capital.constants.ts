//======================================================
// apps\web\shared\base-features\modal-investasi\utils\company-capital.constants.ts
//======================================================

import type { CompanyCapitalFormData } from '../types/company-capital.types';

/* =====================================================
   DEFAULT FORM
===================================================== */

export const DEFAULT_COMPANY_CAPITAL_FORM:
  Readonly<CompanyCapitalFormData> = {

  transactionDate: "",

  sourceType: "CAPITAL_ADDITION",

  cashAccountId: "",

  partyId: "",

  nominal: 0,

  description: "",
};

/** @deprecated Use DEFAULT_COMPANY_CAPITAL_FORM. */
export const DEFAULT_MODAL_INVESTASI_FORM = DEFAULT_COMPANY_CAPITAL_FORM;
