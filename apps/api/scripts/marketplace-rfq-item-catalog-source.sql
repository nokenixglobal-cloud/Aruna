ALTER TABLE marketplace.rfq_items
  ADD COLUMN IF NOT EXISTS source_product_id uuid REFERENCES inventory.products(id) ON DELETE SET NULL;

ALTER TABLE marketplace.rfq_items
  ADD COLUMN IF NOT EXISTS product_image_url text;

CREATE INDEX IF NOT EXISTS idx_rfq_items_source_product
  ON marketplace.rfq_items(source_product_id)
  WHERE source_product_id IS NOT NULL;
