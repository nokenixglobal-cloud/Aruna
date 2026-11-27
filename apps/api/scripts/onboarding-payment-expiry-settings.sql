BEGIN;

CREATE TABLE IF NOT EXISTS system.onboarding_settings (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  payment_expiry_days INTEGER CHECK (payment_expiry_days BETWEEN 1 AND 3650),
  inactive_company_retention_months INTEGER CHECK (inactive_company_retention_months BETWEEN 1 AND 120),
  inactive_unit_retention_months INTEGER CHECK (inactive_unit_retention_months BETWEEN 1 AND 120),
  inactive_tenant_retention_months INTEGER CHECK (inactive_tenant_retention_months BETWEEN 1 AND 120),
  updated_by UUID NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE system.onboarding_settings
  ALTER COLUMN payment_expiry_days DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS inactive_company_retention_months INTEGER
    CHECK (inactive_company_retention_months BETWEEN 1 AND 120),
  ADD COLUMN IF NOT EXISTS inactive_unit_retention_months INTEGER
    CHECK (inactive_unit_retention_months BETWEEN 1 AND 120),
  ADD COLUMN IF NOT EXISTS inactive_tenant_retention_months INTEGER
    CHECK (inactive_tenant_retention_months BETWEEN 1 AND 120);

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'system' AND table_name = 'onboarding_settings'
      AND column_name = 'inactive_company_retention_days'
  ) THEN
    UPDATE system.onboarding_settings
    SET inactive_company_retention_months = COALESCE(
      inactive_company_retention_months,
      GREATEST(1, CEIL(inactive_company_retention_days / 30.0)::integer)
    )
    WHERE inactive_company_retention_days IS NOT NULL;
    ALTER TABLE system.onboarding_settings DROP COLUMN inactive_company_retention_days;
  END IF;
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'system' AND table_name = 'onboarding_settings'
      AND column_name = 'inactive_tenant_retention_days'
  ) THEN
    UPDATE system.onboarding_settings
    SET inactive_tenant_retention_months = COALESCE(
      inactive_tenant_retention_months,
      GREATEST(1, CEIL(inactive_tenant_retention_days / 30.0)::integer)
    )
    WHERE inactive_tenant_retention_days IS NOT NULL;
    ALTER TABLE system.onboarding_settings DROP COLUMN inactive_tenant_retention_days;
  END IF;
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'system' AND table_name = 'onboarding_settings'
      AND column_name = 'inactive_unit_retention_days'
  ) THEN
    UPDATE system.onboarding_settings
    SET inactive_unit_retention_months = COALESCE(
      inactive_unit_retention_months,
      GREATEST(1, CEIL(inactive_unit_retention_days / 30.0)::integer)
    )
    WHERE inactive_unit_retention_days IS NOT NULL;
    ALTER TABLE system.onboarding_settings DROP COLUMN inactive_unit_retention_days;
  END IF;
END $$;

ALTER TABLE companies.setup_drafts
  ADD COLUMN IF NOT EXISTS payment_deadline_at TIMESTAMPTZ NULL;

ALTER TABLE companies.company
  ADD COLUMN IF NOT EXISTS deactivated_at TIMESTAMP WITHOUT TIME ZONE;

ALTER TABLE companies.company_units
  ADD COLUMN IF NOT EXISTS company_deactivated_at TIMESTAMP WITHOUT TIME ZONE;

UPDATE companies.company
SET deactivated_at = COALESCE(deactivated_at, NOW())
WHERE is_active = FALSE;

CREATE INDEX IF NOT EXISTS idx_setup_drafts_payment_deadline
  ON companies.setup_drafts (payment_deadline_at)
  WHERE payment_deadline_at IS NOT NULL;

ALTER TABLE core.tenants
  ADD COLUMN IF NOT EXISTS deactivated_at TIMESTAMP WITHOUT TIME ZONE;

ALTER TABLE companies.company_units
  ADD COLUMN IF NOT EXISTS deactivated_at TIMESTAMP WITHOUT TIME ZONE;

UPDATE core.tenants
SET deactivated_at = NOW()
WHERE is_active = FALSE AND deactivated_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_tenants_deactivated_at
  ON core.tenants (deactivated_at)
  WHERE deactivated_at IS NOT NULL;

-- Preserve the original unit deactivation date when available, and start a
-- full retention window for legacy inactive units without a timestamp.
UPDATE companies.company_units cu
SET deactivated_at = COALESCE(cu.company_deactivated_at, c.deactivated_at, NOW())
FROM companies.company c
WHERE c.id = cu.company_id
  AND cu.is_active = FALSE
  AND cu.deactivated_at IS NULL;

UPDATE companies.company_units cu
SET is_active = FALSE,
    deactivated_at = COALESCE(cu.deactivated_at, c.deactivated_at, NOW()),
    company_deactivated_at = COALESCE(cu.company_deactivated_at, c.deactivated_at, NOW()),
    updated_at = NOW()
FROM companies.company c
WHERE c.id = cu.company_id
  AND c.is_active = FALSE
  AND cu.is_active = TRUE;

CREATE INDEX IF NOT EXISTS idx_company_units_deactivated_at
  ON companies.company_units (deactivated_at)
  WHERE is_active = FALSE AND deactivated_at IS NOT NULL;

-- An active unit must always belong to an active company. Company status
-- changes also synchronize only the units affected by that company action;
-- units that were already inactive remain independently inactive.
CREATE OR REPLACE FUNCTION companies.enforce_active_unit_company()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  parent_is_active BOOLEAN;
BEGIN
  IF NEW.is_active IS DISTINCT FROM TRUE THEN
    IF TG_OP = 'INSERT' THEN
      NEW.deactivated_at := COALESCE(NEW.deactivated_at, NOW());
    ELSIF OLD.is_active IS DISTINCT FROM FALSE THEN
      NEW.deactivated_at := COALESCE(NEW.deactivated_at, NOW());
    END IF;
    RETURN NEW;
  END IF;

  SELECT c.is_active INTO parent_is_active
  FROM companies.company c
  WHERE c.id = NEW.company_id
  FOR SHARE;

  IF parent_is_active IS DISTINCT FROM TRUE THEN
    RAISE EXCEPTION 'Unit usaha hanya dapat aktif jika company aktif'
      USING ERRCODE = '23514';
  END IF;

  IF TG_OP = 'UPDATE' AND OLD.is_active IS DISTINCT FROM TRUE THEN
    NEW.deactivated_at := NULL;
    NEW.company_deactivated_at := NULL;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_active_unit_company ON companies.company_units;
CREATE TRIGGER trg_enforce_active_unit_company
BEFORE INSERT OR UPDATE OF is_active, company_id
ON companies.company_units
FOR EACH ROW
EXECUTE FUNCTION companies.enforce_active_unit_company();

CREATE OR REPLACE FUNCTION companies.sync_company_units_lifecycle()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF OLD.is_active IS DISTINCT FROM NEW.is_active THEN
    IF NEW.is_active = FALSE THEN
      UPDATE companies.company_units
      SET is_active = FALSE,
          deactivated_at = COALESCE(deactivated_at, NOW()),
          company_deactivated_at = COALESCE(company_deactivated_at, NOW()),
          updated_at = NOW()
      WHERE company_id = NEW.id
        AND is_active = TRUE;
    ELSE
      UPDATE companies.company_units
      SET is_active = TRUE,
          deactivated_at = NULL,
          company_deactivated_at = NULL,
          updated_at = NOW()
      WHERE company_id = NEW.id
        AND is_active = FALSE
        AND company_deactivated_at IS NOT NULL;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_company_units_lifecycle ON companies.company;
CREATE TRIGGER trg_sync_company_units_lifecycle
AFTER UPDATE OF is_active
ON companies.company
FOR EACH ROW
EXECUTE FUNCTION companies.sync_company_units_lifecycle();

COMMIT;
