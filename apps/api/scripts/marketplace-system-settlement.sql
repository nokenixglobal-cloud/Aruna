-- Marketplace collection and seller settlement accounting.
-- Apply before enabling marketplace payment confirmation in the API.

CREATE SCHEMA IF NOT EXISTS marketplace;

ALTER TABLE marketplace.payment_sessions
  ADD COLUMN IF NOT EXISTS cash_account_id uuid
    REFERENCES finance.cash_accounts(id) ON DELETE RESTRICT;

CREATE TABLE IF NOT EXISTS marketplace.seller_settlements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  settlement_no varchar(80) NOT NULL UNIQUE,
  seller_type varchar(20) NOT NULL CHECK (seller_type IN ('TENANT', 'COMPANY_UNIT')),
  tenant_id uuid REFERENCES core.tenants(id) ON DELETE RESTRICT,
  unit_uuid uuid REFERENCES companies.company_units(unit_uuid) ON DELETE RESTRICT,
  system_company_id uuid NOT NULL REFERENCES system.system_company(id) ON DELETE RESTRICT,
  cash_account_id uuid NOT NULL REFERENCES finance.cash_accounts(id) ON DELETE RESTRICT,
  amount numeric(18,2) NOT NULL CHECK (amount > 0),
  bank_name varchar(150),
  bank_account_number varchar(100),
  bank_account_holder varchar(150),
  transfer_reference varchar(150) NOT NULL,
  settlement_date date NOT NULL,
  period_start date,
  notes text,
  settled_by uuid REFERENCES core.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ck_marketplace_settlement_owner CHECK (
    (seller_type = 'TENANT' AND tenant_id IS NOT NULL AND unit_uuid IS NULL)
    OR (seller_type = 'COMPANY_UNIT' AND unit_uuid IS NOT NULL AND tenant_id IS NULL)
  )
);

ALTER TABLE marketplace.seller_settlements
  ADD COLUMN IF NOT EXISTS period_start date;

CREATE TABLE IF NOT EXISTS marketplace.order_payment_allocations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_session_id uuid NOT NULL REFERENCES marketplace.payment_sessions(id) ON DELETE RESTRICT,
  order_id uuid NOT NULL UNIQUE REFERENCES inventory.orders(id) ON DELETE RESTRICT,
  system_company_id uuid NOT NULL REFERENCES system.system_company(id) ON DELETE RESTRICT,
  seller_type varchar(20) NOT NULL CHECK (seller_type IN ('TENANT', 'COMPANY_UNIT')),
  tenant_id uuid REFERENCES core.tenants(id) ON DELETE RESTRICT,
  unit_uuid uuid REFERENCES companies.company_units(unit_uuid) ON DELETE RESTRICT,
  product_subtotal numeric(18,2) NOT NULL CHECK (product_subtotal >= 0),
  shipping_amount numeric(18,2) NOT NULL DEFAULT 0 CHECK (shipping_amount >= 0),
  marketplace_fee_amount numeric(18,2) NOT NULL DEFAULT 0 CHECK (marketplace_fee_amount >= 0),
  product_tax_amount numeric(18,2) NOT NULL DEFAULT 0 CHECK (product_tax_amount >= 0),
  seller_payable_amount numeric(18,2) NOT NULL CHECK (seller_payable_amount >= 0),
  courier_payable_amount numeric(18,2) NOT NULL DEFAULT 0 CHECK (courier_payable_amount >= 0),
  settlement_id uuid REFERENCES marketplace.seller_settlements(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ck_marketplace_allocation_owner CHECK (
    (seller_type = 'TENANT' AND tenant_id IS NOT NULL AND unit_uuid IS NULL)
    OR (seller_type = 'COMPANY_UNIT' AND unit_uuid IS NOT NULL AND tenant_id IS NULL)
  ),
  CONSTRAINT ck_marketplace_allocation_fee CHECK (marketplace_fee_amount <= product_subtotal),
  CONSTRAINT ck_marketplace_allocation_settlement_owner CHECK (
    settlement_id IS NULL OR seller_payable_amount > 0
  )
);

CREATE INDEX IF NOT EXISTS idx_marketplace_allocations_seller_pending
  ON marketplace.order_payment_allocations (tenant_id, unit_uuid, created_at)
  WHERE settlement_id IS NULL;

CREATE INDEX IF NOT EXISTS idx_marketplace_allocations_session
  ON marketplace.order_payment_allocations (payment_session_id);

CREATE INDEX IF NOT EXISTS idx_marketplace_settlements_seller_date
  ON marketplace.seller_settlements (seller_type, tenant_id, unit_uuid, settlement_date DESC);

CREATE UNIQUE INDEX IF NOT EXISTS uq_marketplace_seller_settlement_week
  ON marketplace.seller_settlements (seller_type, (COALESCE(tenant_id, unit_uuid)), period_start)
  WHERE period_start IS NOT NULL;

-- Recover seller entitlements for marketplace payments already confirmed by
-- a payment session before this ledger was introduced. This only backfills
-- orders whose paid session records the exact System cash account.
WITH paid_orders AS (
  SELECT DISTINCT ON (o.id)
    ps.id AS payment_session_id,
    o.id AS order_id,
    o.tenant_id,
    o.unit_uuid,
    o.marketplace_fee_amount,
    o.shipping_cost,
    o.tax_amount,
    ca.company_id AS system_company_id,
    COALESCE(SUM(oi.total_price), 0)::numeric AS product_subtotal
  FROM inventory.orders o
  JOIN marketplace.payment_sessions ps
    ON o.id = ANY(ps.order_ids) AND UPPER(ps.status) = 'PAID'
  JOIN finance.cash_accounts ca
    ON ca.id = ps.cash_account_id AND ca.tenant_id IS NULL
  LEFT JOIN inventory.order_items oi ON oi.order_id = o.id
  WHERE UPPER(o.payment_status) = 'PAID'
    AND ((o.tenant_id IS NOT NULL AND o.unit_uuid IS NULL)
      OR (o.tenant_id IS NULL AND o.unit_uuid IS NOT NULL))
  GROUP BY ps.id, o.id, ca.company_id
  ORDER BY o.id, ps.paid_at DESC NULLS LAST, ps.created_at DESC
)
INSERT INTO marketplace.order_payment_allocations (
  payment_session_id, order_id, system_company_id, seller_type,
  tenant_id, unit_uuid, product_subtotal, shipping_amount,
  marketplace_fee_amount, product_tax_amount, seller_payable_amount,
  courier_payable_amount
)
SELECT
  p.payment_session_id,
  p.order_id,
  p.system_company_id,
  CASE WHEN p.tenant_id IS NOT NULL THEN 'TENANT' ELSE 'COMPANY_UNIT' END,
  p.tenant_id,
  p.unit_uuid,
  p.product_subtotal,
  GREATEST(COALESCE(p.shipping_cost, 0), 0),
  LEAST(GREATEST(COALESCE(p.marketplace_fee_amount, 0), 0), p.product_subtotal),
  GREATEST(COALESCE(p.tax_amount, 0), 0),
  GREATEST(p.product_subtotal - LEAST(GREATEST(COALESCE(p.marketplace_fee_amount, 0), 0), p.product_subtotal)
    + GREATEST(COALESCE(p.tax_amount, 0), 0), 0),
  GREATEST(COALESCE(p.shipping_cost, 0), 0)
FROM paid_orders p
ON CONFLICT (order_id) DO NOTHING;

