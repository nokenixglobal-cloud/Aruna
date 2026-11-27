-- Extend assembled-product shipping offers with an optional packaging charge
-- and a buyer-visible delivery estimate. Safe to run after the base quote table.
ALTER TABLE marketplace.assembled_shipping_quotes
  ADD COLUMN IF NOT EXISTS packaging_amount numeric(18,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS estimated_min_days integer,
  ADD COLUMN IF NOT EXISTS estimated_max_days integer;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'marketplace.assembled_shipping_quotes'::regclass
      AND conname = 'chk_assembled_shipping_quotes_packaging_amount'
  ) THEN
    ALTER TABLE marketplace.assembled_shipping_quotes
      ADD CONSTRAINT chk_assembled_shipping_quotes_packaging_amount
      CHECK (packaging_amount >= 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'marketplace.assembled_shipping_quotes'::regclass
      AND conname = 'chk_assembled_shipping_quotes_estimated_days'
  ) THEN
    ALTER TABLE marketplace.assembled_shipping_quotes
      ADD CONSTRAINT chk_assembled_shipping_quotes_estimated_days
      CHECK (
        (estimated_min_days IS NULL AND estimated_max_days IS NULL)
        OR (estimated_min_days >= 1 AND estimated_max_days >= estimated_min_days AND estimated_max_days <= 365)
      );
  END IF;
END $$;
