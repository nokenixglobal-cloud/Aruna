-- Apply once after tenant-company-lifecycle.sql.
-- Make company-owned relational descendants cascade when the retained
-- company/unit roots are purged. The global user account is intentionally
-- excluded; the API detaches its company_id before deleting the company.
BEGIN;

-- Company deactivation previously disabled the owner's global login in some
-- versions. Keep those users able to continue as marketplace buyers.
UPDATE core.users u
SET status_aktif = 1,
    updated_at = NOW()
FROM companies.company c
WHERE c.user_id = u.id
  AND c.is_active = FALSE
  AND c.deactivated_at IS NOT NULL
  AND u.is_approved = TRUE
  AND u.status_aktif <> 1;

DO $$
DECLARE
  constraint_row RECORD;
  definition TEXT;
  constraint_name TEXT;
BEGIN
  CREATE TEMP TABLE _tenant_company_purge_scope (
    relation_oid OID PRIMARY KEY
  ) ON COMMIT DROP;

  INSERT INTO _tenant_company_purge_scope (relation_oid)
  WITH RECURSIVE descendants(relation_oid) AS (
    SELECT 'companies.company'::regclass::oid
    UNION
    SELECT 'companies.company_units'::regclass::oid
    UNION
    SELECT foreign_key.conrelid
    FROM pg_constraint AS foreign_key
    JOIN descendants parent ON parent.relation_oid = foreign_key.confrelid
    WHERE foreign_key.contype = 'f'
      AND foreign_key.conrelid <> 'core.users'::regclass::oid
      AND foreign_key.conrelid <> 'core.tenants'::regclass::oid
  )
  SELECT DISTINCT relation_oid FROM descendants
  ON CONFLICT DO NOTHING;

  FOR constraint_row IN
    SELECT c.oid, c.conname, c.conrelid,
           child_ns.nspname AS child_schema,
           child.relname AS child_table
    FROM pg_constraint c
    JOIN pg_class child ON child.oid = c.conrelid
    JOIN pg_namespace child_ns ON child_ns.oid = child.relnamespace
    JOIN _tenant_company_purge_scope child_scope ON child_scope.relation_oid = c.conrelid
    JOIN _tenant_company_purge_scope parent_scope ON parent_scope.relation_oid = c.confrelid
    WHERE c.contype = 'f'
      AND c.conrelid <> 'core.users'::regclass::oid
      AND c.confrelid <> 'core.users'::regclass::oid
      AND c.conrelid <> c.confrelid
  LOOP
    definition := pg_get_constraintdef(constraint_row.oid, true);
    constraint_name := constraint_row.conname;

    IF definition ~* 'ON DELETE (NO ACTION|RESTRICT|CASCADE|SET NULL|SET DEFAULT)( \([^)]*\))?' THEN
      definition := regexp_replace(
        definition,
        'ON DELETE (NO ACTION|RESTRICT|CASCADE|SET NULL|SET DEFAULT)( \([^)]*\))?',
        'ON DELETE CASCADE',
        'i'
      );
    ELSE
      IF definition ~* '\s+NOT VALID$' THEN
        definition := regexp_replace(definition, '\s+NOT VALID$', '', 'i');
        definition := definition || ' ON DELETE CASCADE NOT VALID';
      ELSE
        definition := definition || ' ON DELETE CASCADE';
      END IF;
    END IF;

    EXECUTE format(
      'ALTER TABLE %I.%I DROP CONSTRAINT %I',
      constraint_row.child_schema,
      constraint_row.child_table,
      constraint_name
    );
    EXECUTE format(
      'ALTER TABLE %I.%I ADD CONSTRAINT %I %s',
      constraint_row.child_schema,
      constraint_row.child_table,
      constraint_name,
      definition
    );
  END LOOP;
END $$;

COMMIT;
