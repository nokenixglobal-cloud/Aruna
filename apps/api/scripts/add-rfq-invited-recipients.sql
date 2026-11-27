-- Run this once on databases where marketplace.rfqs already exists.
CREATE SCHEMA IF NOT EXISTS marketplace;

CREATE TABLE IF NOT EXISTS marketplace.rfq_invited_recipients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_id uuid NOT NULL REFERENCES marketplace.rfqs(id) ON DELETE CASCADE,
  company_id uuid REFERENCES companies.company(id) ON DELETE CASCADE,
  tenant_id uuid REFERENCES core.tenants(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT rfq_invited_recipients_one_target CHECK (
    (company_id IS NOT NULL AND tenant_id IS NULL)
    OR (company_id IS NULL AND tenant_id IS NOT NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_rfq_invited_recipients_company
  ON marketplace.rfq_invited_recipients(rfq_id, company_id)
  WHERE company_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_rfq_invited_recipients_tenant
  ON marketplace.rfq_invited_recipients(rfq_id, tenant_id)
  WHERE tenant_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_rfq_invited_recipients_company
  ON marketplace.rfq_invited_recipients(company_id)
  WHERE company_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_rfq_invited_recipients_tenant
  ON marketplace.rfq_invited_recipients(tenant_id)
  WHERE tenant_id IS NOT NULL;
