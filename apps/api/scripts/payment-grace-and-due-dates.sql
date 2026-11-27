-- Store billing-cycle dates for each independently billed entity and configure
-- the extra active period after the due date. Existing rows are intentionally
-- left with NULL due dates because their original billing cycle is unknown.
BEGIN;

ALTER TABLE system.onboarding_settings
  ADD COLUMN IF NOT EXISTS tenant_payment_expiry_days INTEGER
    CHECK (tenant_payment_expiry_days BETWEEN 1 AND 3650),
  ADD COLUMN IF NOT EXISTS company_payment_grace_days INTEGER
    CHECK (company_payment_grace_days BETWEEN 0 AND 3650),
  ADD COLUMN IF NOT EXISTS unit_payment_grace_days INTEGER
    CHECK (unit_payment_grace_days BETWEEN 0 AND 3650),
  ADD COLUMN IF NOT EXISTS tenant_payment_grace_days INTEGER
    CHECK (tenant_payment_grace_days BETWEEN 0 AND 3650);

ALTER TABLE companies.company
  ADD COLUMN IF NOT EXISTS subscription_billing_cycle VARCHAR(20),
  ADD COLUMN IF NOT EXISTS subscription_started_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS subscription_amount NUMERIC(14,2),
  ADD COLUMN IF NOT EXISTS payment_due_at TIMESTAMPTZ;

ALTER TABLE companies.company_units
  ADD COLUMN IF NOT EXISTS subscription_billing_cycle VARCHAR(20),
  ADD COLUMN IF NOT EXISTS subscription_started_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS subscription_amount NUMERIC(14,2),
  ADD COLUMN IF NOT EXISTS payment_due_at TIMESTAMPTZ;

ALTER TABLE core.tenants
  ADD COLUMN IF NOT EXISTS subscription_billing_cycle VARCHAR(20),
  ADD COLUMN IF NOT EXISTS subscription_started_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS subscription_amount NUMERIC(14,2),
  ADD COLUMN IF NOT EXISTS payment_due_at TIMESTAMPTZ;

ALTER TABLE core.tenant_onboarding_requests
  ADD COLUMN IF NOT EXISTS payment_deadline_at TIMESTAMPTZ;

-- Keep the existing Company expiry value as the initial Tenant policy unless
-- Super Admin has already set a Tenant-specific value.
UPDATE system.onboarding_settings
SET tenant_payment_expiry_days = payment_expiry_days
WHERE id = 1
  AND tenant_payment_expiry_days IS NULL
  AND payment_expiry_days IS NOT NULL;

-- Backfill waiting Tenant invoices using their original invoice creation time.
UPDATE core.tenant_onboarding_requests r
SET payment_deadline_at = (
  SELECT invoice.created_at + (settings.tenant_payment_expiry_days * INTERVAL '1 day')
  FROM system.onboarding_settings settings
  CROSS JOIN LATERAL (
    SELECT i.created_at
    FROM system.system_invoices i
    WHERE i.user_id = r.user_id AND i.status = 'unpaid'
    ORDER BY i.created_at DESC
    LIMIT 1
  ) invoice
  WHERE settings.id = 1 AND settings.tenant_payment_expiry_days IS NOT NULL
)
WHERE EXISTS (
    SELECT 1 FROM system.onboarding_settings settings
    WHERE settings.id = 1 AND settings.tenant_payment_expiry_days IS NOT NULL
  )
  AND r.status = 'WAITING_PAYMENT'
  AND r.payment_deadline_at IS NULL
  AND EXISTS (
    SELECT 1 FROM system.system_invoices i
    WHERE i.user_id = r.user_id AND i.status = 'unpaid'
  );

CREATE INDEX IF NOT EXISTS idx_company_payment_due_active
  ON companies.company (payment_due_at)
  WHERE is_active = TRUE AND payment_due_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_company_units_payment_due_active
  ON companies.company_units (payment_due_at)
  WHERE is_active = TRUE AND payment_due_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_tenants_payment_due_active
  ON core.tenants (payment_due_at)
  WHERE is_active = TRUE AND payment_due_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_tenant_onboarding_payment_deadline
  ON core.tenant_onboarding_requests (payment_deadline_at)
  WHERE status = 'WAITING_PAYMENT' AND payment_deadline_at IS NOT NULL;

-- A company becoming active must not reactivate a unit whose own subscription
-- has already passed its due date and configured grace period.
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
      UPDATE companies.company_units cu
      SET is_active = TRUE,
          deactivated_at = NULL,
          company_deactivated_at = NULL,
          updated_at = NOW()
      WHERE cu.company_id = NEW.id
        AND cu.is_active = FALSE
        AND cu.company_deactivated_at IS NOT NULL
        AND (
          cu.payment_due_at IS NULL
          OR NOT EXISTS (
            SELECT 1
            FROM system.onboarding_settings settings
            WHERE settings.id = 1
              AND settings.unit_payment_grace_days IS NOT NULL
              AND cu.payment_due_at + make_interval(days => settings.unit_payment_grace_days) <= NOW()
          )
        );
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

COMMIT;
