-- Scoped access rules for SYSTEM, COMPANY, and TENANT.
-- Save API rules in one row per scope/context. System uses the reserved zero UUID.
CREATE SCHEMA IF NOT EXISTS security;

CREATE TABLE IF NOT EXISTS security.access_rules (
  id bigserial PRIMARY KEY,
  scope_type varchar(20) NOT NULL CHECK (scope_type IN ('SYSTEM', 'COMPANY', 'TENANT')),
  context_id uuid NOT NULL,
  is_enabled boolean NOT NULL DEFAULT false,
  restricted_roles text[] NOT NULL DEFAULT '{}',
  start_time varchar(5) NULL CHECK (start_time IS NULL OR start_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  end_time varchar(5) NULL CHECK (end_time IS NULL OR end_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  allow_mobile boolean NOT NULL DEFAULT true,
  allow_desktop boolean NOT NULL DEFAULT true,
  allowed_ips text[] NOT NULL DEFAULT '{}',
  created_by uuid NULL REFERENCES core.users(id) ON DELETE SET NULL,
  updated_by uuid NULL REFERENCES core.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_access_rules_time_pair CHECK ((start_time IS NULL) = (end_time IS NULL)),
  CONSTRAINT chk_access_rules_device CHECK (allow_mobile OR allow_desktop),
  CONSTRAINT chk_access_rules_system_context CHECK (
    (scope_type = 'SYSTEM' AND context_id = '00000000-0000-0000-0000-000000000000'::uuid)
    OR (scope_type <> 'SYSTEM' AND context_id <> '00000000-0000-0000-0000-000000000000'::uuid)
  ),
  CONSTRAINT uq_access_rules_scope_context UNIQUE (scope_type, context_id)
);

CREATE INDEX IF NOT EXISTS idx_access_rules_enabled_scope
  ON security.access_rules (scope_type, context_id) WHERE is_enabled = TRUE;
