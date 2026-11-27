CREATE SCHEMA IF NOT EXISTS marketplace;

CREATE TABLE IF NOT EXISTS marketplace.payment_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES core.users(id) ON DELETE CASCADE,
  order_ids uuid[] NOT NULL,
  provider varchar(30) NOT NULL,
  payment_method varchar(30) NOT NULL CHECK (payment_method IN ('VIRTUAL_ACCOUNT', 'EWALLET', 'QRIS')),
  channel_code varchar(30) NOT NULL,
  reference varchar(100) NOT NULL UNIQUE,
  amount numeric(18,2) NOT NULL CHECK (amount > 0),
  status varchar(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PAID', 'EXPIRED', 'FAILED')),
  instructions jsonb NOT NULL DEFAULT '{}'::jsonb,
  expires_at timestamptz NOT NULL,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_marketplace_payment_sessions_user_status
  ON marketplace.payment_sessions (user_id, status, created_at DESC);

ALTER TABLE inventory.orders
  ADD COLUMN IF NOT EXISTS marketplace_fee_amount numeric(18,2) NOT NULL DEFAULT 0;
