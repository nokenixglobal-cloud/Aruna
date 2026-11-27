-- Extend existing marketplace cart_items for assembled products and calculated specifications.
-- No new table is required; existing inventory.orders and order_item_assembled_specs hold checkout results.
ALTER TABLE sales.cart_items
  ALTER COLUMN product_id DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS product_type VARCHAR(20) NOT NULL DEFAULT 'product',
  ADD COLUMN IF NOT EXISTS assembled_id UUID NULL,
  ADD COLUMN IF NOT EXISTS assembled_spec JSONB NULL;

CREATE INDEX IF NOT EXISTS idx_cart_items_assembled_id
  ON sales.cart_items (assembled_id);
