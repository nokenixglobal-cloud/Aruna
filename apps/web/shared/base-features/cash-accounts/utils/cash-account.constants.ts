//======================================================
// apps\web\shared\base-features\cash-accounts\utils\cash-account.constants.ts
//======================================================

import type {
  CashAccountFormData,
} from "../types/cash-account.types";

/* =====================================================
   DEFAULT FORM
===================================================== */

export const DEFAULT_FORM:
  Readonly<CashAccountFormData> = {

  accountName: "",
  accountCode: "",
  accountType: "KAS",
  paymentChannels: [],
  bankName: "",
  accountNumber: "",
  accountHolderName: "",
  description: "",
  bankLogo: null,
  unitUuids: [],
};