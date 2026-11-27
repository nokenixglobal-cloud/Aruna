-- Regional system administrator assignments.
-- A system role grants access to the admin application; this table determines
-- which geographic records a non-super administrator may review.
BEGIN;

CREATE SCHEMA IF NOT EXISTS admin;

CREATE TABLE IF NOT EXISTS admin.admin_scope_assignments (
  admin_id uuid PRIMARY KEY REFERENCES core.users(id) ON DELETE CASCADE,
  scope_level varchar(20) NOT NULL
    CHECK (scope_level IN ('GLOBAL', 'PROVINCE', 'KABUPATEN')),
  province_id varchar REFERENCES wilayah.provinsi(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  kabupaten_id varchar REFERENCES wilayah.kabupaten(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  created_by_admin_id uuid REFERENCES core.users(id) ON DELETE SET NULL,
  updated_by_admin_id uuid REFERENCES core.users(id) ON DELETE SET NULL,
  created_at timestamp without time zone NOT NULL DEFAULT now(),
  updated_at timestamp without time zone NOT NULL DEFAULT now(),
  CONSTRAINT chk_admin_scope_assignment_region CHECK (
    (scope_level = 'GLOBAL' AND province_id IS NULL AND kabupaten_id IS NULL)
    OR (scope_level = 'PROVINCE' AND province_id IS NOT NULL AND kabupaten_id IS NULL)
    OR (scope_level = 'KABUPATEN' AND province_id IS NOT NULL AND kabupaten_id IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_admin_scope_assignments_province
  ON admin.admin_scope_assignments (province_id, scope_level);
CREATE INDEX IF NOT EXISTS idx_admin_scope_assignments_kabupaten
  ON admin.admin_scope_assignments (kabupaten_id)
  WHERE kabupaten_id IS NOT NULL;

-- Migrate assignments if the earlier draft of this feature was already
-- applied under the system schema. Keep the source table intact for review.
DO $$
BEGIN
  IF to_regclass('system.admin_scope_assignments') IS NOT NULL THEN
    INSERT INTO admin.admin_scope_assignments (
      admin_id, scope_level, province_id, kabupaten_id,
      created_by_admin_id, updated_by_admin_id, created_at, updated_at
    )
    SELECT
      admin_id, scope_level, province_id, kabupaten_id,
      created_by_admin_id, updated_by_admin_id, created_at, updated_at
    FROM system.admin_scope_assignments
    ON CONFLICT (admin_id) DO NOTHING;
  END IF;
END $$;

-- Preserve existing province assignments. Existing Super Admin accounts get
-- global scope; non-super admins without a province stay unassigned and will
-- be denied regional review access until Super Admin assigns a scope.
INSERT INTO admin.admin_scope_assignments (
  admin_id, scope_level, province_id, kabupaten_id
)
SELECT
  u.id,
  CASE WHEN BOOL_OR(UPPER(r.name) = 'SUPER_ADMIN') THEN 'GLOBAL' ELSE 'PROVINCE' END,
  CASE WHEN BOOL_OR(UPPER(r.name) = 'SUPER_ADMIN') THEN NULL ELSE u.province_id END,
  NULL
FROM core.users u
JOIN core.user_roles ur ON ur.user_id = u.id
JOIN core.roles r ON r.id = ur.role_id AND r.is_active = TRUE
JOIN core.role_scopes rs ON rs.id = r.scope_id AND rs.is_active = TRUE
WHERE UPPER(rs.code) = 'SYSTEM'
GROUP BY u.id, u.province_id
HAVING BOOL_OR(UPPER(r.name) = 'SUPER_ADMIN') OR u.province_id IS NOT NULL
ON CONFLICT (admin_id) DO NOTHING;

COMMIT;
