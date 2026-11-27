-- Store a selected product variant separately from its parent product.
-- TypeORM synchronization is disabled, so apply this schema change once
-- before deploying the API/frontend changes.
ALTER TABLE inventory.order_items
  ADD COLUMN IF NOT EXISTS variant_id UUID NULL;

CREATE INDEX IF NOT EXISTS idx_order_items_variant_id
  ON inventory.order_items (variant_id);