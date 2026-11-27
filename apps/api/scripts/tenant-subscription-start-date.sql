-- Persist each Tenant's current subscription snapshot separately from its
-- onboarding request and record creation timestamp.
BEGIN;

ALTER TABLE core.tenants
  ADD COLUMN IF NOT EXISTS subscription_started_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS subscription_billing_cycle VARCHAR(20),
  ADD COLUMN IF NOT EXISTS subscription_amount NUMERIC(14,2),
  ADD COLUMN IF NOT EXISTS payment_due_at TIMESTAMPTZ;

-- Approved onboarding requests remain linked to their Tenant. Use their
-- selected period and paid amount to fill missing subscription values. The
-- Tenant creation timestamp is the activation date for this onboarding flow.
UPDATE core.tenants t
SET subscription_billing_cycle = COALESCE(t.subscription_billing_cycle, r.billing_cycle),
    subscription_amount = COALESCE(t.subscription_amount, r.subscription_amount),
    subscription_started_at = COALESCE(t.subscription_started_at, t.created_at),
    payment_due_at = COALESCE(
      t.payment_due_at,
      CASE UPPER(COALESCE(t.subscription_billing_cycle, r.billing_cycle))
        WHEN 'YEARLY' THEN COALESCE(t.subscription_started_at, t.created_at) + INTERVAL '1 year'
        WHEN 'MONTHLY' THEN COALESCE(t.subscription_started_at, t.created_at) + INTERVAL '1 month'
        ELSE NULL
      END
    )
FROM core.tenant_onboarding_requests r
WHERE r.tenant_id = t.id
  AND r.status = 'APPROVED'
  AND COALESCE(t.subscription_billing_cycle, r.billing_cycle) IS NOT NULL;

COMMIT;
