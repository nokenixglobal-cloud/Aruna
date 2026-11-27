-- Revocable user sessions and scoped business login history.
-- Run once before enabling the Tenant/Company security pages.

CREATE SCHEMA IF NOT EXISTS security;

CREATE TABLE IF NOT EXISTS security.business_user_sessions (
  session_id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES core.users(id) ON DELETE CASCADE,
  tenant_id uuid NULL REFERENCES core.tenants(id) ON DELETE CASCADE,
  company_id uuid NULL REFERENCES companies.company(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz NULL,
  ip_address varchar(80) NULL,
  user_agent text NULL,
  CONSTRAINT chk_business_session_context CHECK (tenant_id IS NOT NULL OR company_id IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_business_user_sessions_tenant_active
  ON security.business_user_sessions (tenant_id, last_seen_at DESC)
  WHERE revoked_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_business_user_sessions_company_active
  ON security.business_user_sessions (company_id, last_seen_at DESC)
  WHERE revoked_at IS NULL;

CREATE TABLE IF NOT EXISTS security.business_login_activity (
  id bigserial PRIMARY KEY,
  user_id uuid NULL REFERENCES core.users(id) ON DELETE SET NULL,
  email_snapshot varchar(255) NOT NULL,
  tenant_id uuid NULL REFERENCES core.tenants(id) ON DELETE CASCADE,
  company_id uuid NULL REFERENCES companies.company(id) ON DELETE CASCADE,
  succeeded boolean NOT NULL,
  failure_reason varchar(80) NULL,
  attempted_at timestamptz NOT NULL DEFAULT now(),
  ip_address varchar(80) NULL,
  user_agent text NULL
);

CREATE INDEX IF NOT EXISTS idx_business_login_activity_tenant_time
  ON security.business_login_activity (tenant_id, attempted_at DESC, id DESC);

CREATE INDEX IF NOT EXISTS idx_business_login_activity_company_time
  ON security.business_login_activity (company_id, attempted_at DESC, id DESC);
