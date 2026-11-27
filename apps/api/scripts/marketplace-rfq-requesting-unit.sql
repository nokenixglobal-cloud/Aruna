-- Store the Company Unit that owns the requirement. The RFQ remains owned by
-- its parent Company; a null unit_uuid means the requirement belongs to the Company itself.
ALTER TABLE marketplace.rfqs
  ADD COLUMN IF NOT EXISTS requesting_unit_uuid uuid;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'rfqs_requesting_unit_uuid_fkey'
      AND conrelid = 'marketplace.rfqs'::regclass
  ) THEN
    ALTER TABLE marketplace.rfqs
      ADD CONSTRAINT rfqs_requesting_unit_uuid_fkey
      FOREIGN KEY (requesting_unit_uuid)
      REFERENCES companies.company_units(unit_uuid)
      ON DELETE SET NULL;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'rfqs_requesting_unit_requires_company'
      AND conrelid = 'marketplace.rfqs'::regclass
  ) THEN
    ALTER TABLE marketplace.rfqs
      ADD CONSTRAINT rfqs_requesting_unit_requires_company
      CHECK (requesting_unit_uuid IS NULL OR (company_id IS NOT NULL AND tenant_id IS NULL));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_rfqs_requesting_unit_uuid
  ON marketplace.rfqs(requesting_unit_uuid)
  WHERE requesting_unit_uuid IS NOT NULL;
