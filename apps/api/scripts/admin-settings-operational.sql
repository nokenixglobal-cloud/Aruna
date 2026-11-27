-- Operational settings data for Admin System.
CREATE SCHEMA IF NOT EXISTS system;

CREATE TABLE IF NOT EXISTS system.admin_notification_sources (
  source_key varchar(60) PRIMARY KEY,
  is_enabled boolean NOT NULL DEFAULT true,
  updated_by uuid NULL REFERENCES core.users(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ck_admin_notification_sources_key CHECK (
    source_key IN ('approval', 'payment_received', 'unit_usaha', 'tenant_seller', 'tenant_company', 'company_addon', 'billing_due')
  )
);

ALTER TABLE system.admin_notification_sources
  DROP CONSTRAINT IF EXISTS ck_admin_notification_sources_key;
ALTER TABLE system.admin_notification_sources
  ADD CONSTRAINT ck_admin_notification_sources_key CHECK (
    source_key IN ('approval', 'payment_received', 'unit_usaha', 'tenant_seller', 'tenant_company', 'company_addon', 'billing_due')
  );

INSERT INTO system.admin_notification_sources (source_key, is_enabled)
VALUES
  ('approval', true),
  ('payment_received', true),
  ('unit_usaha', true),
  ('tenant_seller', true),
  ('tenant_company', true),
  ('company_addon', true)
ON CONFLICT (source_key) DO NOTHING;

CREATE TABLE IF NOT EXISTS system.admin_notification_reads (
  admin_user_id uuid NOT NULL REFERENCES core.users(id) ON DELETE CASCADE,
  notification_key varchar(250) NOT NULL,
  category varchar(40) NOT NULL CHECK (
    category IN ('approval', 'unit_usaha', 'tenant_seller', 'tenant_company', 'company_addon', 'billing_due', 'payment_received')
  ),
  read_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pk_admin_notification_reads PRIMARY KEY (admin_user_id, notification_key)
);

CREATE INDEX IF NOT EXISTS idx_admin_notification_reads_read_at
  ON system.admin_notification_reads (read_at);

CREATE TABLE IF NOT EXISTS system.admin_audit_logs (
  id bigserial PRIMARY KEY,
  actor_user_id uuid NULL REFERENCES core.users(id) ON DELETE SET NULL,
  actor_name varchar(200) NOT NULL,
  action varchar(30) NOT NULL,
  route text NOT NULL,
  object_id varchar(150),
  scope_level varchar(30) NOT NULL DEFAULT 'UNASSIGNED',
  province_id varchar(20),
  kabupaten_id varchar(20),
  http_status smallint NOT NULL,
  ip_address varchar(80),
  user_agent text,
  occurred_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_occurred
  ON system.admin_audit_logs (occurred_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_actor
  ON system.admin_audit_logs (actor_user_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_region
  ON system.admin_audit_logs (province_id, kabupaten_id, occurred_at DESC);

CREATE TABLE IF NOT EXISTS system.admin_sessions (
  session_id uuid PRIMARY KEY,
  admin_user_id uuid NOT NULL REFERENCES core.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  ip_address varchar(80),
  user_agent text,
  province_id varchar(20),
  kabupaten_id varchar(20)
);

CREATE INDEX IF NOT EXISTS idx_admin_sessions_active
  ON system.admin_sessions (admin_user_id, expires_at DESC)
  WHERE revoked_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_admin_sessions_region
  ON system.admin_sessions (province_id, kabupaten_id, last_seen_at DESC);

CREATE TABLE IF NOT EXISTS system.admin_login_activity (
  id bigserial PRIMARY KEY,
  admin_user_id uuid NULL REFERENCES core.users(id) ON DELETE SET NULL,
  email_snapshot varchar(255) NOT NULL,
  succeeded boolean NOT NULL,
  failure_reason varchar(80),
  attempted_at timestamptz NOT NULL DEFAULT now(),
  ip_address varchar(80),
  user_agent text,
  province_id varchar(20),
  kabupaten_id varchar(20)
);

CREATE INDEX IF NOT EXISTS idx_admin_login_activity_time
  ON system.admin_login_activity (attempted_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_admin_login_activity_region
  ON system.admin_login_activity (province_id, kabupaten_id, attempted_at DESC);
