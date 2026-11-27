-- Tracks when a company was disabled, separately from general updated_at.
ALTER TABLE companies.company
  ADD COLUMN IF NOT EXISTS deactivated_at timestamp without time zone;

-- Tracks units that were disabled as part of a company-wide deactivation so
-- reactivation does not turn individually inactive units back on.
ALTER TABLE companies.company_units
  ADD COLUMN IF NOT EXISTS company_deactivated_at timestamp without time zone;

-- Start the retention window from migration time for legacy inactive companies
-- whose original deactivation date was not recorded.
UPDATE companies.company
SET deactivated_at = NOW()
WHERE is_active = FALSE
  AND deactivated_at IS NULL;

-- Enforce the agreed lifecycle rule for companies already inactive before
-- this migration: their active units are disabled and tagged for restoration.
UPDATE companies.company_units AS cu
SET is_active = FALSE,
    company_deactivated_at = COALESCE(cu.company_deactivated_at, c.deactivated_at, NOW()),
    updated_at = NOW()
FROM companies.company AS c
WHERE c.id = cu.company_id
  AND c.is_active = FALSE
  AND cu.is_active = TRUE;

CREATE INDEX IF NOT EXISTS idx_company_deactivated_at
  ON companies.company (deactivated_at)
  WHERE is_active = FALSE;
