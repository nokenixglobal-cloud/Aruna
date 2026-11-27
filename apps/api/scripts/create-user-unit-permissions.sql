-- Per-unit Team Access permissions. Existing core.user_permissions remain
-- Company-level grants; this relation scopes Unit menu grants to one unit.
CREATE TABLE IF NOT EXISTS core.user_unit_permissions (
  user_id uuid NOT NULL REFERENCES core.users(id) ON DELETE CASCADE,
  company_id uuid NOT NULL REFERENCES companies.company(id) ON DELETE CASCADE,
  unit_uuid uuid NOT NULL REFERENCES companies.company_units(unit_uuid) ON DELETE CASCADE,
  permission_id integer NOT NULL REFERENCES core.permissions(id) ON DELETE CASCADE,
  created_at timestamp without time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, unit_uuid, permission_id)
);

CREATE INDEX IF NOT EXISTS idx_user_unit_permissions_company_unit
  ON core.user_unit_permissions (company_id, unit_uuid);

CREATE INDEX IF NOT EXISTS idx_user_unit_permissions_user
  ON core.user_unit_permissions (user_id);
