CREATE TABLE IF NOT EXISTS companies.company_manpower_contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies.company(id) ON UPDATE CASCADE ON DELETE CASCADE,
  manpower_id uuid REFERENCES companies.company_manpower(id) ON UPDATE CASCADE ON DELETE SET NULL,
  employee_name varchar(255) NOT NULL,
  jabatan_name varchar(150),
  placement_name varchar(255),
  manpower_snapshot jsonb NOT NULL DEFAULT '{}'::jsonb,
  jabatan_tugas_snapshot jsonb NOT NULL DEFAULT '[]'::jsonb,
  jabatan_tanggung_jawab_snapshot jsonb NOT NULL DEFAULT '[]'::jsonb,
  contract_number varchar(100),
  title varchar(150) NOT NULL,
  contract_type varchar(24) NOT NULL,
  document_type varchar(24) NOT NULL DEFAULT 'contract',
  status varchar(20) NOT NULL DEFAULT 'draft',
  start_date date NOT NULL,
  end_date date,
  signed_at date,
  termination_date date,
  termination_note text,
  file_path text,
  file_name varchar(255),
  file_mime varchar(100),
  file_size integer,
  notes text,
  created_by uuid,
  updated_by uuid,
  created_at timestamp without time zone NOT NULL DEFAULT now(),
  updated_at timestamp without time zone NOT NULL DEFAULT now(),
  CONSTRAINT company_manpower_contracts_type_valid
    CHECK (contract_type IN ('pkwt', 'pkwtt', 'freelance', 'internship', 'daily', 'other')),
  CONSTRAINT company_manpower_contracts_status_valid
    CHECK (status IN ('draft', 'active', 'terminated')),
  CONSTRAINT company_manpower_contracts_dates_valid
    CHECK (end_date IS NULL OR end_date >= start_date),
  CONSTRAINT company_manpower_contracts_termination_valid
    CHECK (status <> 'terminated' OR termination_date IS NOT NULL)
);

ALTER TABLE companies.company_manpower_contracts
  ADD COLUMN IF NOT EXISTS manpower_snapshot jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS jabatan_tugas_snapshot jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS jabatan_tanggung_jawab_snapshot jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS document_type varchar(24) NOT NULL DEFAULT 'contract';

UPDATE companies.company_manpower_contracts c
SET manpower_snapshot = jsonb_build_object(
      'nik', m.nik,
      'npwp', m.npwp,
      'email', m.email,
      'no_hp', m.no_hp,
      'tempat_lahir', m.tempat_lahir,
      'tanggal_lahir', m.tanggal_lahir,
      'alamat', m.alamat,
      'pendidikan', m.pendidikan
    ),
    jabatan_tugas_snapshot = COALESCE((
      SELECT jsonb_agg(jt.description ORDER BY jt.sort_order, jt.created_at)
      FROM companies.company_jabatan_tugas jt
      WHERE jt.jabatan_id = m.jabatan_id
    ), '[]'::jsonb),
    jabatan_tanggung_jawab_snapshot = COALESCE((
      SELECT jsonb_agg(jt.description ORDER BY jt.sort_order, jt.created_at)
      FROM companies.company_jabatan_tanggung_jawab jt
      WHERE jt.jabatan_id = m.jabatan_id
    ), '[]'::jsonb)
FROM companies.company_manpower m
WHERE c.manpower_id = m.id
  AND c.company_id = m.company_id
  AND c.manpower_snapshot = '{}'::jsonb;

CREATE INDEX IF NOT EXISTS idx_company_manpower_contracts_company_status
  ON companies.company_manpower_contracts(company_id, status, end_date);

CREATE INDEX IF NOT EXISTS idx_company_manpower_contracts_manpower
  ON companies.company_manpower_contracts(company_id, manpower_id, start_date DESC);

CREATE UNIQUE INDEX IF NOT EXISTS uq_company_manpower_contract_number
  ON companies.company_manpower_contracts(company_id, LOWER(contract_number))
  WHERE contract_number IS NOT NULL AND BTRIM(contract_number) <> '';

CREATE TABLE IF NOT EXISTS companies.company_contract_number_sequences (
  company_id uuid NOT NULL REFERENCES companies.company(id) ON UPDATE CASCADE ON DELETE CASCADE,
  contract_year integer NOT NULL,
  contract_type varchar(24) NOT NULL,
  last_number integer NOT NULL DEFAULT 0,
  updated_at timestamp without time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (company_id, contract_year, contract_type),
  CONSTRAINT company_contract_number_sequences_year_valid CHECK (contract_year BETWEEN 2000 AND 9999),
  CONSTRAINT company_contract_number_sequences_number_valid CHECK (last_number >= 0),
  CONSTRAINT company_contract_number_sequences_type_valid
    CHECK (contract_type IN ('pkwt', 'pkwtt', 'freelance', 'internship', 'daily', 'other'))
);

-- Keep the signed new-contract/renewal PDF as an auditable document.
CREATE TABLE IF NOT EXISTS companies.company_manpower_contract_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies.company(id) ON UPDATE CASCADE ON DELETE CASCADE,
  contract_id uuid NOT NULL REFERENCES companies.company_manpower_contracts(id) ON UPDATE CASCADE ON DELETE CASCADE,
  document_type varchar(24) NOT NULL DEFAULT 'contract',
  file_path text NOT NULL,
  file_name varchar(255) NOT NULL,
  file_mime varchar(100) NOT NULL DEFAULT 'application/pdf',
  file_size integer,
  uploaded_by uuid,
  created_at timestamp without time zone NOT NULL DEFAULT now(),
  CONSTRAINT company_manpower_contract_documents_type_valid
    CHECK (document_type IN ('contract', 'addendum', 'renewal', 'termination', 'other'))
);

CREATE INDEX IF NOT EXISTS idx_company_manpower_contract_documents_contract
  ON companies.company_manpower_contract_documents(company_id, contract_id, created_at DESC);
