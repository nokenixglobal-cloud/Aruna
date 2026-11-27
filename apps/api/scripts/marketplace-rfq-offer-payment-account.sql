ALTER TABLE marketplace.rfq_offers
  ADD COLUMN IF NOT EXISTS payment_account_id uuid,
  ADD COLUMN IF NOT EXISTS payment_account_type varchar(16),
  ADD COLUMN IF NOT EXISTS payment_account_name varchar(255),
  ADD COLUMN IF NOT EXISTS payment_account_code varchar(50),
  ADD COLUMN IF NOT EXISTS payment_bank_name varchar(255),
  ADD COLUMN IF NOT EXISTS payment_account_number varchar(150),
  ADD COLUMN IF NOT EXISTS payment_account_holder_name varchar(150);
