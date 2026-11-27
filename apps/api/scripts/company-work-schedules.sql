-- Company and unit employee work schedules. Unit rows are optional overrides;
-- without one, the unit inherits its company's schedule.
CREATE TABLE IF NOT EXISTS companies.company_work_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies.company(id) ON DELETE CASCADE,
  unit_uuid uuid REFERENCES companies.company_units(unit_uuid) ON DELETE CASCADE,
  schedule jsonb NOT NULL,
  created_by uuid,
  updated_by uuid,
  created_at timestamp without time zone NOT NULL DEFAULT now(),
  updated_at timestamp without time zone NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_company_work_schedules_company
  ON companies.company_work_schedules (company_id)
  WHERE unit_uuid IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_company_work_schedules_unit
  ON companies.company_work_schedules (company_id, unit_uuid)
  WHERE unit_uuid IS NOT NULL;
