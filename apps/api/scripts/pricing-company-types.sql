-- Company type subscription pricing (monthly/yearly).
-- Apply once after the settings.company_types and master schemas exist.
CREATE TABLE IF NOT EXISTS master.pricing_company_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_type_id uuid NOT NULL REFERENCES settings.company_types(id) ON UPDATE CASCADE ON DELETE CASCADE,
  billing_cycle varchar(20) NOT NULL CHECK (billing_cycle IN ('MONTHLY', 'YEARLY')),
  price integer NOT NULL DEFAULT 0 CHECK (price >= 0),
  discount_rp integer NOT NULL DEFAULT 0 CHECK (discount_rp >= 0),
  discount_pct numeric(5,2) NOT NULL DEFAULT 0 CHECK (discount_pct >= 0 AND discount_pct <= 100),
  final_price integer NOT NULL DEFAULT 0 CHECK (final_price >= 0),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_pricing_company_type_cycle UNIQUE (company_type_id, billing_cycle)
);

CREATE INDEX IF NOT EXISTS idx_pricing_company_types_active
  ON master.pricing_company_types (company_type_id, billing_cycle)
  WHERE is_active = true;

DROP TRIGGER IF EXISTS trg_pricing_company_types_updated ON master.pricing_company_types;
CREATE TRIGGER trg_pricing_company_types_updated
  BEFORE UPDATE ON master.pricing_company_types
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
