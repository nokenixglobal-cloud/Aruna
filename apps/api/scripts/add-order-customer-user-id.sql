-- Associate marketplace checkout orders with the authenticated customer so
-- the customer can securely view their order history and payment status.
ALTER TABLE inventory.orders
  ADD COLUMN IF NOT EXISTS customer_user_id UUID NULL;

CREATE INDEX IF NOT EXISTS idx_orders_customer_user_id
  ON inventory.orders (customer_user_id);
