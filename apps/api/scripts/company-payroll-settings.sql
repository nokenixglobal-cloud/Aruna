CREATE TABLE IF NOT EXISTS companies.company_payroll_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies.company(id) ON UPDATE CASCADE ON DELETE CASCADE,
  unit_uuid uuid REFERENCES companies.company_units(unit_uuid) ON UPDATE CASCADE ON DELETE CASCADE,
  settings jsonb NOT NULL,
  created_by uuid,
  updated_by uuid,
  created_at timestamp without time zone NOT NULL DEFAULT now(),
  updated_at timestamp without time zone NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS company_payroll_settings_company_unique
  ON companies.company_payroll_settings(company_id)
  WHERE unit_uuid IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS company_payroll_settings_unit_unique
  ON companies.company_payroll_settings(company_id, unit_uuid)
  WHERE unit_uuid IS NOT NULL;
