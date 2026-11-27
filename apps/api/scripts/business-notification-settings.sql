-- Scoped operational notification preferences for Company and Tenant dashboards.
-- Personal notification preferences remain in core.user_preferences.
CREATE SCHEMA IF NOT EXISTS settings;

CREATE TABLE IF NOT EXISTS settings.business_notification_settings (
  scope_type varchar(16) NOT NULL CHECK (scope_type IN ('company', 'tenant')),
  scope_id uuid NOT NULL,
  source_key varchar(32) NOT NULL CHECK (source_key IN ('transaksi', 'chat', 'promo', 'system')),
  is_enabled boolean NOT NULL DEFAULT true,
  updated_by uuid NULL REFERENCES core.users(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pk_business_notification_settings PRIMARY KEY (scope_type, scope_id, source_key)
);

CREATE INDEX IF NOT EXISTS idx_business_notification_settings_scope
  ON settings.business_notification_settings (scope_type, scope_id);
