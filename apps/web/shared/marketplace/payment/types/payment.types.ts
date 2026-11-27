export type MarketplacePaymentMethod = {
  id: string;
  code: string;
  name: string;
  type: string;
  icon?: string | null;
  description?: string | null;
};

export type MarketplaceBankAccount = {
  id: string;
  account_name: string;
  account_number?: string | null;
  account_holder_name?: string | null;
  account_code?: string | null;
  bank_name?: string | null;
  bank_logo?: string | null;
};

export type MarketplacePaymentChoice = {
  payment_method_id: string;
  cash_account_id: string | null;
};
