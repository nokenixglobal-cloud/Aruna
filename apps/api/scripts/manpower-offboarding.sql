ALTER TABLE companies.company_manpower
  ADD COLUMN IF NOT EXISTS employment_status varchar(16) NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS tanggal_keluar date;

DO $$
BEGIN
  ALTER TABLE companies.company_manpower
    ADD CONSTRAINT company_manpower_employment_status_check
    CHECK (employment_status IN ('active', 'inactive'));
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE INDEX IF NOT EXISTS idx_company_manpower_employment_status
  ON companies.company_manpower (company_id, employment_status);
