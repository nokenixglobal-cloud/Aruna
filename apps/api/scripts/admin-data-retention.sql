-- Retention policy for administrative operational data.
-- Run once after admin-settings-operational.sql.
BEGIN;

CREATE SCHEMA IF NOT EXISTS system;

CREATE TABLE IF NOT EXISTS system.admin_data_retention_settings (
  setting_key varchar(40) PRIMARY KEY,
  retention_days integer NOT NULL CHECK (retention_days BETWEEN 30 AND 3650),
  updated_by uuid NULL REFERENCES core.users(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ck_admin_data_retention_settings_key CHECK (
    setting_key IN ('audit_log', 'login_activity', 'admin_sessions', 'notification_reads')
  )
);

INSERT INTO system.admin_data_retention_settings (setting_key, retention_days)
VALUES
  ('audit_log', 365),
  ('login_activity', 180),
  ('admin_sessions', 90),
  ('notification_reads', 180)
ON CONFLICT (setting_key) DO NOTHING;

COMMIT;
