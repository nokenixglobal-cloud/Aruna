-- RFQ drafts and published requests shared by company and tenant dashboards.
CREATE SCHEMA IF NOT EXISTS marketplace;

CREATE TABLE IF NOT EXISTS marketplace.rfqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid,
  tenant_id uuid,
  requesting_unit_uuid uuid REFERENCES companies.company_units(unit_uuid) ON DELETE SET NULL,
  created_by uuid NOT NULL REFERENCES core.users(id) ON DELETE RESTRICT,
  rfq_type varchar(16) NOT NULL CHECK (rfq_type IN ('terbuka', 'tertutup')),
  internal_reference varchar(80) NOT NULL,
  procurement_method varchar(16) NOT NULL CHECK (procurement_method IN ('tender', 'nego')),
  procurement_type varchar(16) NOT NULL CHECK (procurement_type IN ('barang', 'jasa', 'both')),
  title varchar(250) NOT NULL,
  duration_days integer NOT NULL CHECK (duration_days > 0),
  estimated_budget numeric(20,2),
  scope text NOT NULL,
  technical_specification text,
  barang_specification text,
  province_id varchar(100) NOT NULL,
  city_id varchar(100) NOT NULL,
  district_id varchar(100) NOT NULL,
  village_id varchar(100) NOT NULL,
  address_line text NOT NULL,
  postal_code varchar(5) NOT NULL CHECK (postal_code ~ '^[0-9]{5}$'),
  latitude numeric(10,7),
  longitude numeric(10,7),
  submission_deadline timestamptz NOT NULL,
  tax_treatment varchar(20) NOT NULL CHECK (tax_treatment IN ('include_tax', 'exclude_tax', 'no_tax')),
  payment_scheme text,
  status varchar(20) NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'PUBLISHED', 'CLOSED', 'CANCELLED')),
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT rfqs_exactly_one_owner CHECK ((company_id IS NOT NULL AND tenant_id IS NULL) OR (company_id IS NULL AND tenant_id IS NOT NULL))
);

-- Keep existing installations compatible with the explicit no-tax option.
ALTER TABLE marketplace.rfqs
  DROP CONSTRAINT IF EXISTS rfqs_tax_treatment_check;
ALTER TABLE marketplace.rfqs
  ADD CONSTRAINT rfqs_tax_treatment_check
  CHECK (tax_treatment IN ('include_tax', 'exclude_tax', 'no_tax'));

ALTER TABLE marketplace.rfqs
  ADD COLUMN IF NOT EXISTS requesting_unit_uuid uuid REFERENCES companies.company_units(unit_uuid) ON DELETE SET NULL;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'rfqs_requesting_unit_requires_company'
      AND conrelid = 'marketplace.rfqs'::regclass
  ) THEN
    ALTER TABLE marketplace.rfqs
      ADD CONSTRAINT rfqs_requesting_unit_requires_company
      CHECK (requesting_unit_uuid IS NULL OR (company_id IS NOT NULL AND tenant_id IS NULL));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_rfqs_requesting_unit_uuid
  ON marketplace.rfqs(requesting_unit_uuid)
  WHERE requesting_unit_uuid IS NOT NULL;

ALTER TABLE marketplace.rfqs
  ADD COLUMN IF NOT EXISTS technical_specification text;

UPDATE marketplace.rfqs
SET technical_specification = barang_specification
WHERE technical_specification IS NULL
  AND barang_specification IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_rfqs_company_reference ON marketplace.rfqs(company_id, internal_reference) WHERE company_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_rfqs_tenant_reference ON marketplace.rfqs(tenant_id, internal_reference) WHERE tenant_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_rfqs_company_created ON marketplace.rfqs(company_id, created_at DESC) WHERE company_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_rfqs_tenant_created ON marketplace.rfqs(tenant_id, created_at DESC) WHERE tenant_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_rfqs_public_status_deadline ON marketplace.rfqs(status, submission_deadline) WHERE status = 'PUBLISHED';

CREATE TABLE IF NOT EXISTS marketplace.rfq_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_id uuid NOT NULL REFERENCES marketplace.rfqs(id) ON DELETE CASCADE,
  item_type varchar(16) NOT NULL CHECK (item_type IN ('barang', 'jasa')),
  name varchar(250) NOT NULL,
  brand_id varchar(100),
  brand_name varchar(200),
  quantity numeric(20,4) NOT NULL CHECK (quantity > 0),
  product_unit_id varchar(100) NOT NULL,
  unit_name varchar(120) NOT NULL,
  estimated_price numeric(20,2),
  source_product_id uuid REFERENCES inventory.products(id) ON DELETE SET NULL,
  product_image_url text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE marketplace.rfq_items ADD COLUMN IF NOT EXISTS source_product_id uuid REFERENCES inventory.products(id) ON DELETE SET NULL;
ALTER TABLE marketplace.rfq_items ADD COLUMN IF NOT EXISTS product_image_url text;
CREATE INDEX IF NOT EXISTS idx_rfq_items_rfq ON marketplace.rfq_items(rfq_id, sort_order);

CREATE TABLE IF NOT EXISTS marketplace.rfq_invited_suppliers (
  rfq_id uuid NOT NULL REFERENCES marketplace.rfqs(id) ON DELETE CASCADE,
  supplier_uuid uuid NOT NULL REFERENCES companies.suppliers(supplier_uuid) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (rfq_id, supplier_uuid)
);

CREATE TABLE IF NOT EXISTS marketplace.rfq_invited_recipients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_id uuid NOT NULL REFERENCES marketplace.rfqs(id) ON DELETE CASCADE,
  company_id uuid REFERENCES companies.company(id) ON DELETE CASCADE,
  unit_uuid uuid REFERENCES companies.company_units(unit_uuid) ON DELETE CASCADE,
  tenant_id uuid REFERENCES core.tenants(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT rfq_invited_recipients_one_target CHECK (
    (company_id IS NOT NULL AND tenant_id IS NULL)
    OR (company_id IS NULL AND tenant_id IS NOT NULL)
  )
);
ALTER TABLE marketplace.rfq_invited_recipients
  ADD COLUMN IF NOT EXISTS unit_uuid uuid REFERENCES companies.company_units(unit_uuid) ON DELETE CASCADE;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'rfq_invited_recipients_unit_requires_company'
      AND conrelid = 'marketplace.rfq_invited_recipients'::regclass
  ) THEN
    ALTER TABLE marketplace.rfq_invited_recipients
      ADD CONSTRAINT rfq_invited_recipients_unit_requires_company
      CHECK (unit_uuid IS NULL OR (company_id IS NOT NULL AND tenant_id IS NULL));
  END IF;
END $$;
CREATE UNIQUE INDEX IF NOT EXISTS uq_rfq_invited_recipients_company
  ON marketplace.rfq_invited_recipients(rfq_id, company_id) WHERE company_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_rfq_invited_recipients_tenant
  ON marketplace.rfq_invited_recipients(rfq_id, tenant_id) WHERE tenant_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_rfq_invited_recipients_company
  ON marketplace.rfq_invited_recipients(company_id) WHERE company_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_rfq_invited_recipients_company_unit
  ON marketplace.rfq_invited_recipients(unit_uuid) WHERE unit_uuid IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_rfq_invited_recipients_tenant
  ON marketplace.rfq_invited_recipients(tenant_id) WHERE tenant_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS marketplace.rfq_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_id uuid NOT NULL REFERENCES marketplace.rfqs(id) ON DELETE CASCADE,
  rfq_item_id uuid REFERENCES marketplace.rfq_items(id) ON DELETE CASCADE,
  file_kind varchar(16) NOT NULL CHECK (file_kind IN ('image', 'document')),
  original_name varchar(255) NOT NULL,
  file_name varchar(255) NOT NULL,
  file_url text NOT NULL,
  mime_type varchar(150) NOT NULL,
  size_bytes bigint NOT NULL CHECK (size_bytes > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE marketplace.rfq_attachments
  ADD COLUMN IF NOT EXISTS rfq_item_id uuid REFERENCES marketplace.rfq_items(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_rfq_attachments_rfq ON marketplace.rfq_attachments(rfq_id, created_at);
CREATE INDEX IF NOT EXISTS idx_rfq_attachments_item ON marketplace.rfq_attachments(rfq_item_id) WHERE rfq_item_id IS NOT NULL;
