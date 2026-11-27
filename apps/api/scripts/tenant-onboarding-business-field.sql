-- Add the one business field selected during standard tenant onboarding.
-- Existing requests remain nullable so historical records are preserved;
-- new submissions require a valid active field in the API.
ALTER TABLE core.tenant_onboarding_requests
  ADD COLUMN IF NOT EXISTS bidang_usaha_id uuid
  REFERENCES master.bidang_usaha(id) ON DELETE RESTRICT;

CREATE INDEX IF NOT EXISTS idx_tenant_onboarding_business_field
  ON core.tenant_onboarding_requests(bidang_usaha_id);
