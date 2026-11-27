-- Lifecycle controls for separately billed company Add-on modules.
-- Existing Add-ons inherit the Company's current billing cycle and due date,
-- because previous onboarding invoices charged these items together. Their
-- historical price is left unknown unless it was captured at provisioning.
BEGIN;

ALTER TABLE system.onboarding_settings
  ADD COLUMN IF NOT EXISTS addon_payment_grace_days INTEGER
    CHECK (addon_payment_grace_days BETWEEN 0 AND 3650),
  ADD COLUMN IF NOT EXISTS inactive_addon_retention_months INTEGER
    CHECK (inactive_addon_retention_months BETWEEN 1 AND 120);

ALTER TABLE companies.company_addon_modules
  ADD COLUMN IF NOT EXISTS subscription_billing_cycle VARCHAR(20),
  ADD COLUMN IF NOT EXISTS subscription_started_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS subscription_amount NUMERIC(14,2),
  ADD COLUMN IF NOT EXISTS payment_due_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS deactivated_at TIMESTAMPTZ;

UPDATE companies.company_addon_modules cam
SET subscription_billing_cycle = c.subscription_billing_cycle,
    payment_due_at = c.payment_due_at,
    subscription_started_at = COALESCE(cam.subscription_started_at, cam.created_at, c.created_at),
    deactivated_at = CASE WHEN cam.is_active = FALSE
                          THEN COALESCE(cam.deactivated_at, cam.updated_at, NOW())
                          ELSE cam.deactivated_at END
FROM companies.company c
WHERE c.id = cam.company_id
  AND (cam.subscription_billing_cycle IS NULL OR cam.payment_due_at IS NULL
       OR cam.subscription_started_at IS NULL
       OR (cam.is_active = FALSE AND cam.deactivated_at IS NULL));

CREATE INDEX IF NOT EXISTS idx_company_addon_payment_due_active
  ON companies.company_addon_modules (payment_due_at)
  WHERE is_active = TRUE AND payment_due_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_company_addon_retention
  ON companies.company_addon_modules (deactivated_at)
  WHERE is_active = FALSE AND deactivated_at IS NOT NULL;

COMMIT;
