-- Ensure every company has a stable system-generated code.
BEGIN;

ALTER TABLE companies.company
  ADD COLUMN IF NOT EXISTS code VARCHAR(50);

CREATE SEQUENCE IF NOT EXISTS companies.company_code_seq
  AS BIGINT
  START WITH 1
  INCREMENT BY 1
  NO MINVALUE
  NO MAXVALUE
  CACHE 1;

-- Keep the sequence ahead of codes already issued by this generator.
DO $$
DECLARE
  sequence_last_value BIGINT;
  sequence_called BOOLEAN;
  highest_issued_code BIGINT;
BEGIN
  SELECT last_value, is_called
    INTO sequence_last_value, sequence_called
  FROM companies.company_code_seq;

  SELECT MAX(SUBSTRING(code FROM '^CMP-([0-9]+)$')::BIGINT)
    INTO highest_issued_code
  FROM companies.company
  WHERE code ~ '^CMP-[0-9]+$';

  IF highest_issued_code IS NOT NULL
     AND (NOT sequence_called OR highest_issued_code > sequence_last_value) THEN
    PERFORM setval('companies.company_code_seq', highest_issued_code, TRUE);
  END IF;
END
$$;

-- Backfill existing records without changing codes that already exist.
WITH missing_codes AS (
  SELECT id, NEXTVAL('companies.company_code_seq') AS serial
  FROM companies.company
  WHERE code IS NULL OR BTRIM(code) = ''
)
UPDATE companies.company AS company
SET code = 'CMP-' || CASE
  WHEN LENGTH(missing_codes.serial::TEXT) < 6
    THEN LPAD(missing_codes.serial::TEXT, 6, '0')
  ELSE missing_codes.serial::TEXT
END
FROM missing_codes
WHERE company.id = missing_codes.id;

CREATE OR REPLACE FUNCTION companies.assign_company_code()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  next_serial BIGINT;
BEGIN
  IF NEW.code IS NULL OR BTRIM(NEW.code) = '' THEN
    next_serial := NEXTVAL('companies.company_code_seq');
    NEW.code := 'CMP-' || CASE
      WHEN LENGTH(next_serial::TEXT) < 6 THEN LPAD(next_serial::TEXT, 6, '0')
      ELSE next_serial::TEXT
    END;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_assign_company_code ON companies.company;
DROP TRIGGER IF EXISTS trg_assign_company_code_insert ON companies.company;
DROP TRIGGER IF EXISTS trg_assign_company_code_update ON companies.company;

CREATE TRIGGER trg_assign_company_code_insert
BEFORE INSERT ON companies.company
FOR EACH ROW
EXECUTE FUNCTION companies.assign_company_code();

CREATE TRIGGER trg_assign_company_code_update
BEFORE UPDATE OF code ON companies.company
FOR EACH ROW
EXECUTE FUNCTION companies.assign_company_code();

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM companies.company
    GROUP BY code
    HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION 'Kode Company duplikat ditemukan. Perbaiki kode duplikat sebelum menambahkan indeks unik.';
  END IF;
END
$$;

CREATE UNIQUE INDEX IF NOT EXISTS uq_companies_company_code
  ON companies.company (code);

ALTER TABLE companies.company
  ALTER COLUMN code SET NOT NULL;

COMMIT;
