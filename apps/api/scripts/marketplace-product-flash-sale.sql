-- Idempotent extension of existing products table for scheduled Flash Sale.
-- No new table is created.
ALTER TABLE inventory.products
  ADD COLUMN IF NOT EXISTS discount_price NUMERIC(15, 2) NULL,
  ADD COLUMN IF NOT EXISTS discount_type VARCHAR(20) NOT NULL DEFAULT 'none',
  ADD COLUMN IF NOT EXISTS discount_start_at TIMESTAMP NULL,
  ADD COLUMN IF NOT EXISTS discount_end_at TIMESTAMP NULL;

CREATE INDEX IF NOT EXISTS idx_products_flash_sale_window
  ON inventory.products (discount_start_at, discount_end_at)
  WHERE discount_type = 'amount' AND discount_price IS NOT NULL;
