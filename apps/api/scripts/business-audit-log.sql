-- Business audit history for Company and Tenant dashboards.
-- Safe to run more than once. New events are captured by BusinessAuditLogInterceptor.
CREATE SCHEMA IF NOT EXISTS security;

CREATE TABLE IF NOT EXISTS security.business_audit_logs (
  id bigserial PRIMARY KEY,
  context_type varchar(20) NOT NULL CHECK (context_type IN ('COMPANY', 'TENANT')),
  context_id uuid NOT NULL,
  actor_user_id uuid NULL REFERENCES core.users(id) ON DELETE SET NULL,
  actor_name varchar(255) NOT NULL,
  action varchar(20) NOT NULL,
  route varchar(2000) NOT NULL,
  object_id varchar(150) NULL,
  http_status integer NOT NULL,
  ip_address varchar(80) NULL,
  user_agent text NULL,
  occurred_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_business_audit_logs_context_time
  ON security.business_audit_logs (context_type, context_id, occurred_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_business_audit_logs_actor_time
  ON security.business_audit_logs (actor_user_id, occurred_at DESC);
