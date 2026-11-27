CREATE TABLE IF NOT EXISTS finance.manual_receivables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL,
  customer_name text NOT NULL,
  source_label text NOT NULL DEFAULT 'Piutang Manual',
  reference_no text,
  transaction_date date NOT NULL,
  due_date date,
  amount numeric(16, 2) NOT NULL CHECK (amount > 0),
  amount_paid numeric(16, 2) NOT NULL DEFAULT 0 CHECK (amount_paid >= 0),
  description text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (amount_paid <= amount)
);

CREATE INDEX IF NOT EXISTS idx_manual_receivables_company_due
  ON finance.manual_receivables (company_id, due_date);

CREATE TABLE IF NOT EXISTS finance.manual_receivable_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL,
  receivable_id uuid NOT NULL REFERENCES finance.manual_receivables(id) ON DELETE CASCADE,
  cash_account_id uuid NOT NULL REFERENCES finance.cash_accounts(id),
  payment_date date NOT NULL,
  amount numeric(16, 2) NOT NULL CHECK (amount > 0),
  reference_no text,
  description text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_manual_receivable_payments_company_receivable
  ON finance.manual_receivable_payments (company_id, receivable_id, payment_date DESC);
