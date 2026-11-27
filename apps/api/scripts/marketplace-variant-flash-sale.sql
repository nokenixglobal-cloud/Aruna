-- Variant-level marketplace promotions. Run once before deploying the API.
ALTER TABLE inventory.product_variants
  ADD COLUMN IF NOT EXISTS discount_price NUMERIC(15, 2) NULL,
  ADD COLUMN IF NOT EXISTS discount_start_at TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS discount_end_at TIMESTAMPTZ NULL;

CREATE INDEX IF NOT EXISTS idx_product_variants_active_flash_sale
  ON inventory.product_variants (discount_start_at, discount_end_at)
  WHERE discount_price IS NOT NULL;
