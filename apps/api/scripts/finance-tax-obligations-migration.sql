CREATE TABLE IF NOT EXISTS finance.tax_obligations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL,
  tax_type_id uuid NOT NULL REFERENCES finance.tax_types(id),
  period_start date NOT NULL,
  due_date date,
  reference_no text,
  tax_base numeric(16, 2) NOT NULL DEFAULT 0 CHECK (tax_base >= 0),
  amount numeric(16, 2) NOT NULL CHECK (amount > 0),
  amount_paid numeric(16, 2) NOT NULL DEFAULT 0 CHECK (amount_paid >= 0),
  source_type varchar(20) NOT NULL DEFAULT 'MANUAL',
  description text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (amount_paid <= amount)
);

CREATE INDEX IF NOT EXISTS idx_tax_obligations_company_period
  ON finance.tax_obligations (company_id, period_start DESC);

CREATE TABLE IF NOT EXISTS finance.tax_obligation_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL,
  tax_obligation_id uuid NOT NULL REFERENCES finance.tax_obligations(id) ON DELETE CASCADE,
  cash_account_id uuid NOT NULL REFERENCES finance.cash_accounts(id),
  payment_date date NOT NULL,
  amount numeric(16, 2) NOT NULL CHECK (amount > 0),
  reference_no text,
  description text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tax_obligation_payments_company_obligation
  ON finance.tax_obligation_payments (company_id, tax_obligation_id, payment_date DESC);
