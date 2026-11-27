-- Tenant onboarding documents are reviewed before payment is opened.
-- Existing rows keep their current state; new submissions use WAITING_VERIFICATION.
BEGIN;

ALTER TABLE core.tenant_onboarding_requests
  DROP CONSTRAINT IF EXISTS tenant_onboarding_requests_status_check;

ALTER TABLE core.tenant_onboarding_requests
  ADD CONSTRAINT tenant_onboarding_requests_status_check
  CHECK (status IN ('WAITING_VERIFICATION', 'WAITING_PAYMENT', 'PENDING', 'APPROVED', 'REJECTED'));

-- Legacy WAITING_PAYMENT rows predate document approval. Return those unpaid
-- requests to document review so they cannot bypass the new checkpoint.
UPDATE core.tenant_onboarding_requests
SET status='WAITING_VERIFICATION', payment_deadline_at=NULL,
    subscription_amount=NULL, reviewed_by=NULL, reviewed_at=NULL,
    updated_at=NOW()
WHERE status='WAITING_PAYMENT'
  AND (reviewed_by IS NULL OR reviewed_at IS NULL);

UPDATE core.users u
SET status_setup='waiting_verification', has_paid=FALSE,
    is_approved=FALSE, updated_at=NOW()
FROM core.tenant_onboarding_requests r
WHERE r.user_id=u.id AND r.status='WAITING_VERIFICATION';

CREATE INDEX IF NOT EXISTS idx_tenant_onboarding_status_submitted
  ON core.tenant_onboarding_requests (status, submitted_at DESC);

COMMIT;
