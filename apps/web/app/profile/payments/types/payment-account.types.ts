//============================================================
//apps\web\app\profile\payments\types\payment-account.types.ts
//============================================================
export type PaymentAccount = {
  id: string;
  provider: string;
  account_name: string;
  account_number: string;
  is_primary: boolean;
  is_active: boolean;
};

export type PaymentAccountForm = Pick<PaymentAccount, "provider" | "account_name" | "account_number">;
