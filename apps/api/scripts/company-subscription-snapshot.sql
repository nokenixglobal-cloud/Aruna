-- Persist Company Type subscription metadata so the admin list can show the
-- agreed price and activation date even after master pricing changes.
BEGIN;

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

-- Older approved onboarding drafts retained the selected billing cycle in
-- pricing_data. Restore it when the Company row does not yet have a snapshot.
UPDATE companies.company c
SET subscription_billing_cycle = COALESCE(
  c.subscription_billing_cycle,
  (
    SELECT CASE UPPER(COALESCE(d.pricing_data->>'billing_period', d.pricing_data->>'subscription_billing_period', ''))
      WHEN 'MONTHLY' THEN 'MONTHLY'
      WHEN 'BULANAN' THEN 'MONTHLY'
      WHEN 'YEARLY' THEN 'YEARLY'
      WHEN 'TAHUNAN' THEN 'YEARLY'
      ELSE NULL
    END
    FROM companies.setup_drafts d
    WHERE d.user_id = c.user_id
      AND d.status = 'approved'
    ORDER BY d.updated_at DESC
    LIMIT 1
  )
)
WHERE c.subscription_billing_cycle IS NULL;

UPDATE companies.company_units cu
SET subscription_billing_cycle = COALESCE(cu.subscription_billing_cycle, c.subscription_billing_cycle)
FROM companies.company c
WHERE c.id = cu.company_id
  AND cu.subscription_billing_cycle IS NULL;

-- Existing companies predate the subscription snapshot. Use their registration
-- timestamp as the best available activation date. Leave amount NULL so the
-- API can explicitly mark the displayed current master price as a fallback.
UPDATE companies.company
SET subscription_started_at = COALESCE(subscription_started_at, created_at),
    payment_due_at = COALESCE(
      payment_due_at,
      CASE UPPER(subscription_billing_cycle)
        WHEN 'YEARLY' THEN COALESCE(subscription_started_at, created_at) + INTERVAL '1 year'
        WHEN 'MONTHLY' THEN COALESCE(subscription_started_at, created_at) + INTERVAL '1 month'
        ELSE NULL
      END
    )
WHERE subscription_started_at IS NULL OR payment_due_at IS NULL;

UPDATE companies.company_units
SET subscription_started_at = COALESCE(subscription_started_at, created_at),
    payment_due_at = COALESCE(
      payment_due_at,
      CASE UPPER(subscription_billing_cycle)
        WHEN 'YEARLY' THEN COALESCE(subscription_started_at, created_at) + INTERVAL '1 year'
        WHEN 'MONTHLY' THEN COALESCE(subscription_started_at, created_at) + INTERVAL '1 month'
        ELSE NULL
      END
    )
WHERE subscription_started_at IS NULL OR payment_due_at IS NULL;

COMMIT;
