-- Make companies.company_legalities the canonical source for onboarding NIB/NPWP.
BEGIN;

ALTER TABLE companies.company_legalities
  ADD COLUMN IF NOT EXISTS source_key VARCHAR(32),
  ADD COLUMN IF NOT EXISTS nama_notaris TEXT,
  ADD COLUMN IF NOT EXISTS kedudukan_notaris TEXT,
  ADD COLUMN IF NOT EXISTS klasifikasi TEXT,
  ADD COLUMN IF NOT EXISTS kualifikasi TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS uq_company_legalities_company_source_key
  ON companies.company_legalities (company_id, source_key)
  WHERE source_key IS NOT NULL;

-- Mark existing NIB/NPWP rows as onboarding-owned and sync their numbers from
-- the old company columns while preserving any uploaded files.
WITH candidates AS (
  SELECT DISTINCT ON (c.id, source.source_key)
    c.id AS company_id,
    source.source_key,
    source.name,
    source.number,
    cl.id AS legality_id
  FROM companies.company c
  CROSS JOIN LATERAL (VALUES
    ('npwp'::varchar, 'NPWP'::varchar, NULLIF(BTRIM(c.npwp), '')),
    ('nib'::varchar, 'NIB'::varchar, NULLIF(BTRIM(c.nib), ''))
  ) AS source(source_key, name, number)
  LEFT JOIN companies.company_legalities cl
    ON cl.company_id = c.id
   AND LOWER(BTRIM(cl.nama)) = LOWER(source.name)
   AND cl.deleted_at IS NULL
  WHERE source.number IS NOT NULL
  ORDER BY c.id, source.source_key, cl.created_at NULLS LAST, cl.id
)
UPDATE companies.company_legalities cl
SET source_key = candidates.source_key,
    nama = candidates.name,
    nomor = candidates.number,
    keterangan = COALESCE(cl.keterangan, 'Data dari setup awal perusahaan')
FROM candidates
WHERE candidates.legality_id = cl.id
  AND cl.source_key IS NULL;

INSERT INTO companies.company_legalities (company_id, source_key, nama, nomor, keterangan)
SELECT c.id, source.source_key, source.name, source.number,
       'Data dari setup awal perusahaan'
FROM companies.company c
CROSS JOIN LATERAL (VALUES
  ('npwp'::varchar, 'NPWP'::varchar, NULLIF(BTRIM(c.npwp), '')),
  ('nib'::varchar, 'NIB'::varchar, NULLIF(BTRIM(c.nib), ''))
) AS source(source_key, name, number)
WHERE source.number IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM companies.company_legalities cl
    WHERE cl.company_id = c.id AND cl.source_key = source.source_key
  );

-- Mark existing manually-created canonical NPWP/NIB rows too, including records
-- that were previously saved only in the legalities table.
WITH canonical_rows AS (
  SELECT DISTINCT ON (cl.company_id, LOWER(BTRIM(cl.nama)))
    cl.id,
    cl.company_id,
    LOWER(BTRIM(cl.nama)) AS source_key
  FROM companies.company_legalities cl
  WHERE cl.source_key IS NULL
    AND LOWER(BTRIM(cl.nama)) IN ('npwp', 'nib')
    AND cl.deleted_at IS NULL
  ORDER BY cl.company_id, LOWER(BTRIM(cl.nama)), cl.created_at, cl.id
)
UPDATE companies.company_legalities cl
SET source_key = canonical_rows.source_key
FROM canonical_rows
WHERE cl.id = canonical_rows.id
  AND NOT EXISTS (
    SELECT 1 FROM companies.company_legalities existing
    WHERE existing.company_id = canonical_rows.company_id
      AND existing.source_key = canonical_rows.source_key
      AND existing.deleted_at IS NULL
  );

-- Values have been copied to legalities; clear the legacy duplicate fields.
UPDATE companies.company c
SET npwp = NULL,
    nib = NULL
WHERE c.npwp IS NOT NULL OR c.nib IS NOT NULL;

COMMIT;
