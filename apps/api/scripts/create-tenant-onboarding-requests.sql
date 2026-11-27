-- Standard tenant applications are stored separately from premium company setup drafts.
CREATE TABLE IF NOT EXISTS core.tenant_onboarding_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES core.users(id) ON DELETE CASCADE,
  store_name varchar(200) NOT NULL,
  slug varchar(150) NOT NULL,
  description text NOT NULL DEFAULT '',
  address text NOT NULL,
  provinsi_id varchar(100) NOT NULL,
  kabupaten_id varchar(100) NOT NULL,
  latitude numeric(10,7),
  longitude numeric(10,7),
  bidang_usaha_id uuid REFERENCES master.bidang_usaha(id) ON DELETE RESTRICT,
  billing_cycle varchar(20),
  subscription_amount numeric(14,2),
  full_name varchar(200) NOT NULL,
  nik varchar(16) NOT NULL,
  birth_date date NOT NULL,
  identity_address text NOT NULL,
  ktp_photo_url text NOT NULL,
  selfie_photo_url text NOT NULL,
  status varchar(20) NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('WAITING_VERIFICATION', 'WAITING_PAYMENT', 'PENDING', 'APPROVED', 'REJECTED')),
  rejection_reason text,
  tenant_id uuid REFERENCES core.tenants(id) ON DELETE SET NULL,
  reviewed_by uuid,
  reviewed_at timestamp without time zone,
  submitted_at timestamp without time zone NOT NULL DEFAULT NOW(),
  created_at timestamp without time zone NOT NULL DEFAULT NOW(),
  updated_at timestamp without time zone NOT NULL DEFAULT NOW(),
  CONSTRAINT tenant_onboarding_nik_16_digits CHECK (nik ~ '^[0-9]{16}$')
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_tenant_onboarding_one_request_per_user
  ON core.tenant_onboarding_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_tenant_onboarding_status_submitted
  ON core.tenant_onboarding_requests(status, submitted_at DESC);

-- Upgrade existing installations so an unpaid application is not exposed to
-- the admin approval queue before its invoice is settled.
ALTER TABLE core.tenant_onboarding_requests
  DROP CONSTRAINT IF EXISTS tenant_onboarding_requests_status_check;
ALTER TABLE core.tenant_onboarding_requests
  ADD CONSTRAINT tenant_onboarding_requests_status_check
  CHECK (status IN ('WAITING_VERIFICATION', 'WAITING_PAYMENT', 'PENDING', 'APPROVED', 'REJECTED'));
ALTER TABLE core.tenant_onboarding_requests
  ADD COLUMN IF NOT EXISTS billing_cycle varchar(20),
  ADD COLUMN IF NOT EXISTS subscription_amount numeric(14,2),
  ADD COLUMN IF NOT EXISTS latitude numeric(10,7),
  ADD COLUMN IF NOT EXISTS longitude numeric(10,7);
