-- Run once to align already-approved manpower accounts with the STAFF role.
-- The role is scoped to COMPANY and remains attached to each account's company_id.
BEGIN;

CREATE TEMP TABLE _approved_manpower_staff_roles
ON COMMIT DROP
AS
SELECT DISTINCT
  u.id AS user_id,
  u.company_id,
  staff_role.id AS role_id,
  existing_company_role.unit_uuid
FROM companies.company_manpower mp
JOIN core.users u
  ON u.id = mp.user_id
 AND u.company_id = mp.company_id
JOIN core.roles staff_role
  ON UPPER(TRIM(staff_role.name)) = 'STAFF'
 AND staff_role.is_active = true
JOIN core.role_scopes staff_scope
  ON staff_scope.id = staff_role.scope_id
 AND staff_scope.code = 'COMPANY'
 AND staff_scope.is_active = true
LEFT JOIN LATERAL (
  SELECT ur.unit_uuid
  FROM core.user_roles ur
  JOIN core.company_roles cr
    ON cr.id = ur.company_role_id
  WHERE ur.user_id = u.id
    AND cr.company_id = mp.company_id
  ORDER BY ur.unit_uuid NULLS LAST
  LIMIT 1
) existing_company_role ON true
WHERE mp.user_id IS NOT NULL
  AND LOWER(TRIM(mp.status)) = 'approved';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM _approved_manpower_staff_roles
  ) THEN
    RAISE EXCEPTION
      'No approved manpower accounts matched a core.roles STAFF role with COMPANY scope';
  END IF;
END $$;

UPDATE core.users u
SET role = 'staff',
    updated_at = NOW()
FROM _approved_manpower_staff_roles m
WHERE u.id = m.user_id
  AND u.company_id = m.company_id;

-- Remove any previous company-scoped catalog role from these manpower users.
DELETE FROM core.user_roles ur
USING _approved_manpower_staff_roles m,
      core.roles r,
      core.role_scopes rs
WHERE ur.user_id = m.user_id
  AND ur.role_id = r.id
  AND r.scope_id = rs.id
  AND rs.code = 'COMPANY';

-- Remove company-role assignments for the matching company only.
DELETE FROM core.user_roles ur
USING _approved_manpower_staff_roles m,
      core.company_roles cr
WHERE ur.user_id = m.user_id
  AND ur.company_role_id = cr.id
  AND cr.company_id = m.company_id;

INSERT INTO core.user_roles (user_id, role_id, unit_uuid)
SELECT m.user_id, m.role_id, m.unit_uuid
FROM _approved_manpower_staff_roles m
WHERE NOT EXISTS (
  SELECT 1
  FROM core.user_roles ur
  WHERE ur.user_id = m.user_id
    AND ur.role_id = m.role_id
)
ON CONFLICT DO NOTHING;

COMMIT;
