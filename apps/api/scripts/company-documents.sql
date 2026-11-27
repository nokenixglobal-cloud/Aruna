-- Create the table on a fresh database. Existing installations receive additive changes below.
CREATE TABLE IF NOT EXISTS companies.company_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies.company(id) ON DELETE CASCADE,
  format_id UUID NULL,
  category VARCHAR(24) NOT NULL DEFAULT 'administratif',
  title VARCHAR(180) NOT NULL,
  nomor VARCHAR,
  tanggal_terbit DATE,
  tanggal_berlaku DATE,
  masa_berlaku_hari INTEGER,
  file_path TEXT NOT NULL,
  file_name VARCHAR(255),
  mime_type VARCHAR(120),
  file_size BIGINT,
  status VARCHAR DEFAULT 'aktif',
  sumber VARCHAR DEFAULT 'system',
  keterangan TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  created_by UUID,
  updated_by UUID
);

ALTER TABLE companies.company_documents
  ADD COLUMN IF NOT EXISTS category VARCHAR(24),
  ADD COLUMN IF NOT EXISTS title VARCHAR(180);

-- This table previously required a template format for every row. Company archive files
-- are free-form, so new records do not need a format_id; existing values remain intact.
ALTER TABLE companies.company_documents
  ALTER COLUMN format_id DROP NOT NULL;

UPDATE companies.company_documents
SET category = 'administratif'
WHERE category IS NULL OR category NOT IN ('administratif', 'operasional', 'template');

UPDATE companies.company_documents
SET title = COALESCE(NULLIF(BTRIM(file_name), ''), NULLIF(BTRIM(nomor), ''), 'Dokumen perusahaan')
WHERE title IS NULL OR BTRIM(title) = '';

ALTER TABLE companies.company_documents
  ALTER COLUMN category SET DEFAULT 'administratif',
  ALTER COLUMN category SET NOT NULL,
  ALTER COLUMN title SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'chk_company_documents_category'
      AND conrelid = 'companies.company_documents'::regclass
  ) THEN
    ALTER TABLE companies.company_documents
      ADD CONSTRAINT chk_company_documents_category
      CHECK (category IN ('administratif', 'operasional', 'template'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_company_documents_company_category_updated
  ON companies.company_documents (company_id, category, updated_at DESC);
