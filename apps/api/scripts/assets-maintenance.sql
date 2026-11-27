CREATE TABLE IF NOT EXISTS assets.asset_maintenance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies.company(id) ON UPDATE CASCADE ON DELETE CASCADE,
  asset_id uuid NOT NULL REFERENCES assets.company_assets(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  maintenance_type varchar(20) NOT NULL CHECK (maintenance_type IN ('preventive', 'corrective')),
  title varchar(180) NOT NULL,
  description text,
  scheduled_date date NOT NULL,
  assigned_to varchar(180),
  estimated_cost numeric(18,2) NOT NULL DEFAULT 0 CHECK (estimated_cost >= 0),
  actual_cost numeric(18,2) CHECK (actual_cost IS NULL OR actual_cost >= 0),
  started_date date,
  completed_date date,
  completion_note text,
  capital_review_required boolean NOT NULL DEFAULT false,
  status varchar(24) NOT NULL DEFAULT 'scheduled'
    CHECK (status IN ('draft', 'pending_approval', 'approved', 'rejected', 'scheduled', 'in_progress', 'completed', 'cancelled')),
  created_by uuid,
  approved_by uuid,
  completed_by uuid,
  created_at timestamp without time zone NOT NULL DEFAULT now(),
  updated_at timestamp without time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_asset_maintenance_company_date
  ON assets.asset_maintenance (company_id, scheduled_date DESC);

CREATE INDEX IF NOT EXISTS idx_asset_maintenance_company_status
  ON assets.asset_maintenance (company_id, status);

CREATE INDEX IF NOT EXISTS idx_asset_maintenance_asset
  ON assets.asset_maintenance (asset_id, scheduled_date DESC);
