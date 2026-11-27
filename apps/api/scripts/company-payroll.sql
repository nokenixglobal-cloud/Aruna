CREATE TABLE IF NOT EXISTS companies.company_payroll_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies.company(id) ON UPDATE CASCADE ON DELETE CASCADE,
  period_start date NOT NULL,
  period_end date NOT NULL,
  status varchar(20) NOT NULL DEFAULT 'draft',
  employee_count integer NOT NULL DEFAULT 0,
  gross_total numeric(20, 2) NOT NULL DEFAULT 0,
  created_by uuid,
  updated_by uuid,
  created_at timestamp without time zone NOT NULL DEFAULT now(),
  updated_at timestamp without time zone NOT NULL DEFAULT now(),
  CONSTRAINT company_payroll_runs_period_valid CHECK (period_end >= period_start),
  CONSTRAINT company_payroll_runs_status_valid CHECK (status IN ('draft', 'finalized')),
  CONSTRAINT company_payroll_runs_company_period_unique UNIQUE (company_id, period_start)
);

CREATE TABLE IF NOT EXISTS companies.company_payroll_run_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id uuid NOT NULL REFERENCES companies.company_payroll_runs(id) ON UPDATE CASCADE ON DELETE CASCADE,
  company_id uuid NOT NULL REFERENCES companies.company(id) ON UPDATE CASCADE ON DELETE CASCADE,
  manpower_id uuid NOT NULL,
  employee_name varchar(255) NOT NULL,
  jabatan_id uuid,
  jabatan_name varchar(150) NOT NULL,
  placement_name varchar(255),
  base_salary numeric(20, 2) NOT NULL DEFAULT 0,
  fixed_components jsonb NOT NULL DEFAULT '[]'::jsonb,
  attendance_days integer NOT NULL DEFAULT 0,
  attendance_daily_rate numeric(20, 2) NOT NULL DEFAULT 0,
  attendance_amount numeric(20, 2) NOT NULL DEFAULT 0,
  approved_overtime_minutes integer NOT NULL DEFAULT 0,
  overtime_hourly_rate numeric(20, 2) NOT NULL DEFAULT 0,
  overtime_amount numeric(20, 2) NOT NULL DEFAULT 0,
  taxable boolean NOT NULL DEFAULT true,
  gross_amount numeric(20, 2) NOT NULL DEFAULT 0,
  created_at timestamp without time zone NOT NULL DEFAULT now(),
  CONSTRAINT company_payroll_run_items_employee_unique UNIQUE (run_id, manpower_id)
);

ALTER TABLE companies.company_payroll_run_items
  ADD COLUMN IF NOT EXISTS placement_name varchar(255);

CREATE INDEX IF NOT EXISTS idx_company_payroll_runs_company_period
  ON companies.company_payroll_runs(company_id, period_start DESC);

CREATE INDEX IF NOT EXISTS idx_company_payroll_run_items_company_run
  ON companies.company_payroll_run_items(company_id, run_id);
