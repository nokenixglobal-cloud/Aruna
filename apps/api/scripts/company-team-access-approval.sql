-- Persist pending Company Team Access changes before approval.
-- Apply this script once before using the new Team Access approval flow.

ALTER TABLE core.company_roles
  ADD COLUMN IF NOT EXISTS jabatan_id uuid;

DO $$
BEGIN
  ALTER TABLE core.company_roles
    ADD CONSTRAINT fk_company_roles_jabatan
    FOREIGN KEY (jabatan_id)
    REFERENCES companies.company_jabatan(id)
    ON UPDATE CASCADE
    ON DELETE SET NULL;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

UPDATE core.company_roles cr
SET jabatan_id = cj.id
FROM companies.company_jabatan cj
WHERE cr.company_id = cj.company_id
  AND cr.jabatan_id IS NULL
  AND LOWER(TRIM(cr.name)) = LOWER(TRIM(cj.name));

CREATE UNIQUE INDEX IF NOT EXISTS uq_company_roles_company_jabatan
  ON core.company_roles (company_id, jabatan_id)
  WHERE jabatan_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS companies.company_team_access_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies.company(id) ON DELETE CASCADE,
  manpower_id uuid NOT NULL REFERENCES companies.company_manpower(id) ON DELETE CASCADE,
  requested_by uuid NOT NULL REFERENCES core.users(id) ON DELETE RESTRICT,
  action character varying(16) NOT NULL CHECK (action IN ('create', 'update')),
  company_role_id uuid NOT NULL REFERENCES core.company_roles(id) ON DELETE RESTRICT,
  permissions jsonb NOT NULL DEFAULT '[]'::jsonb,
  status character varying(16) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by uuid REFERENCES core.users(id) ON DELETE SET NULL,
  reviewed_at timestamp without time zone,
  review_note text,
  created_at timestamp without time zone NOT NULL DEFAULT now(),
  updated_at timestamp without time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_company_team_access_requests_company
  ON companies.company_team_access_requests (company_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_company_team_access_requests_manpower
  ON companies.company_team_access_requests (manpower_id, created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS uq_company_team_access_request_pending
  ON companies.company_team_access_requests (company_id, manpower_id)
  WHERE status = 'pending';
