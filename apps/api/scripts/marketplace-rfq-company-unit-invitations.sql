-- Allow closed RFQs to target a company unit while authorization and notification
-- continue to use the parent company account. Rename the first implementation's
-- column if that earlier migration was already applied.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'marketplace'
      AND table_name = 'rfq_invited_recipients'
      AND column_name = 'company_unit_id'
  ) THEN
    IF NOT EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = 'marketplace'
        AND table_name = 'rfq_invited_recipients'
        AND column_name = 'unit_uuid'
    ) THEN
      ALTER TABLE marketplace.rfq_invited_recipients
        RENAME COLUMN company_unit_id TO unit_uuid;
    ELSE
      EXECUTE 'UPDATE marketplace.rfq_invited_recipients SET unit_uuid = COALESCE(unit_uuid, company_unit_id)';
      ALTER TABLE marketplace.rfq_invited_recipients DROP COLUMN company_unit_id CASCADE;
    END IF;
  END IF;
END $$;

ALTER TABLE marketplace.rfq_invited_recipients
  ADD COLUMN IF NOT EXISTS unit_uuid uuid;

ALTER TABLE marketplace.rfq_invited_recipients
  DROP CONSTRAINT IF EXISTS rfq_invited_recipients_company_unit_id_fkey;
ALTER TABLE marketplace.rfq_invited_recipients
  DROP CONSTRAINT IF EXISTS rfq_invited_recipients_unit_requires_company;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'rfq_invited_recipients_unit_uuid_fkey'
      AND conrelid = 'marketplace.rfq_invited_recipients'::regclass
  ) THEN
    ALTER TABLE marketplace.rfq_invited_recipients
      ADD CONSTRAINT rfq_invited_recipients_unit_uuid_fkey
      FOREIGN KEY (unit_uuid)
      REFERENCES companies.company_units(unit_uuid)
      ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'rfq_invited_recipients_unit_requires_company'
      AND conrelid = 'marketplace.rfq_invited_recipients'::regclass
  ) THEN
    ALTER TABLE marketplace.rfq_invited_recipients
      ADD CONSTRAINT rfq_invited_recipients_unit_requires_company
      CHECK (unit_uuid IS NULL OR (company_id IS NOT NULL AND tenant_id IS NULL));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_rfq_invited_recipients_company_unit
  ON marketplace.rfq_invited_recipients(unit_uuid)
  WHERE unit_uuid IS NOT NULL;
