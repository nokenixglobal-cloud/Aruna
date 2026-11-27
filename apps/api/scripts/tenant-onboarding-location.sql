-- Store the selected Tenant location with the application and transfer it to
-- the approved Tenant's map coordinates after final activation approval.
BEGIN;

ALTER TABLE core.tenant_onboarding_requests
  ADD COLUMN IF NOT EXISTS latitude numeric(10,7),
  ADD COLUMN IF NOT EXISTS longitude numeric(10,7);

ALTER TABLE core.tenants
  ADD COLUMN IF NOT EXISTS shipping_latitude numeric(10,7),
  ADD COLUMN IF NOT EXISTS shipping_longitude numeric(10,7);

COMMIT;
