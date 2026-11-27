-- System tax settings are owned by system.system_company, not companies.company.
-- Company tax settings remain isolated in finance.tax_types.
-- This table has not been used for tax entries; recreate it with the correct scope.
DROP TABLE IF EXISTS system.tax_types;

CREATE TABLE system.tax_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  system_company_id uuid NOT NULL
    REFERENCES system.system_company(id) ON DELETE RESTRICT,
  code varchar(50) NOT NULL,
  category varchar(20) NOT NULL CHECK (category IN ('PPN', 'PPh')),
  type varchar(50) NOT NULL,
  name varchar(150) NOT NULL,
  rate numeric(8, 4) NOT NULL CHECK (rate >= 0),
  description text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp without time zone NOT NULL DEFAULT now(),
  updated_at timestamp without time zone NOT NULL DEFAULT now(),
  CONSTRAINT uq_system_tax_types_company_code UNIQUE (system_company_id, code)
);

CREATE INDEX IF NOT EXISTS idx_system_tax_types_company_category_active
  ON system.tax_types (system_company_id, category, is_active, name);
