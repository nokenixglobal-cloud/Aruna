-- Durable system-side tax liabilities created from paid Company onboarding invoices.
-- Run once after the system.tax_types table and onboarding invoice tables exist.
BEGIN;

CREATE TABLE IF NOT EXISTS system.tax_obligations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  system_company_id uuid NOT NULL REFERENCES system.system_company(id) ON DELETE RESTRICT,
  invoice_id uuid NOT NULL REFERENCES system.system_invoices(id) ON DELETE RESTRICT,
  invoice_no varchar(100) NOT NULL,
  user_id uuid,
  payer_name varchar(200),
  payer_email varchar(200),
  source_type varchar(40) NOT NULL DEFAULT 'COMPANY_ONBOARDING',
  tax_type_id uuid,
  tax_code varchar(50) NOT NULL,
  tax_name varchar(150) NOT NULL,
  tax_rate numeric(8,4) NOT NULL DEFAULT 0 CHECK (tax_rate >= 0),
  period_start date NOT NULL,
  tax_base numeric(16,2) NOT NULL DEFAULT 0 CHECK (tax_base >= 0),
  amount numeric(16,2) NOT NULL CHECK (amount > 0),
  amount_paid numeric(16,2) NOT NULL DEFAULT 0 CHECK (amount_paid >= 0 AND amount_paid <= amount),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_system_tax_obligation_invoice_code UNIQUE (invoice_id, tax_code)
);

CREATE INDEX IF NOT EXISTS idx_system_tax_obligations_period
  ON system.tax_obligations (system_company_id, period_start DESC);
CREATE INDEX IF NOT EXISTS idx_system_tax_obligations_payer
  ON system.tax_obligations (payer_name, payer_email);

CREATE TABLE IF NOT EXISTS system.onboarding_invoice_snapshots (
  invoice_id uuid PRIMARY KEY REFERENCES system.system_invoices(id) ON DELETE RESTRICT,
  system_company_id uuid NOT NULL REFERENCES system.system_company(id) ON DELETE RESTRICT,
  invoice_no varchar(100) NOT NULL,
  source_type varchar(40) NOT NULL DEFAULT 'COMPANY_ONBOARDING',
  payer_name varchar(200),
  payer_email varchar(200),
  company_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  tenant_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  unit_usaha_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  pricing_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  issuer_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  subtotal numeric(16,2) NOT NULL DEFAULT 0,
  tax_amount numeric(16,2) NOT NULL DEFAULT 0,
  total numeric(16,2) NOT NULL DEFAULT 0,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE system.onboarding_invoice_snapshots
  ADD COLUMN IF NOT EXISTS source_type varchar(40) NOT NULL DEFAULT 'COMPANY_ONBOARDING';
ALTER TABLE system.onboarding_invoice_snapshots
  ADD COLUMN IF NOT EXISTS tenant_data jsonb NOT NULL DEFAULT '{}'::jsonb;

CREATE TABLE IF NOT EXISTS system.tax_obligation_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  system_company_id uuid NOT NULL REFERENCES system.system_company(id) ON DELETE RESTRICT,
  tax_obligation_id uuid NOT NULL REFERENCES system.tax_obligations(id) ON DELETE RESTRICT,
  payment_date date NOT NULL,
  amount numeric(16,2) NOT NULL CHECK (amount > 0),
  billing_code varchar(100),
  ntpn varchar(100),
  reference_no varchar(150),
  receipt_url text,
  notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_system_tax_obligation_payments
  ON system.tax_obligation_payments (system_company_id, tax_obligation_id, payment_date DESC);

-- Backfill obligations for paid Company onboarding invoices whose setup draft
-- still contains its tax snapshot. Future records are written at payment time.
INSERT INTO system.tax_obligations (
  system_company_id, invoice_id, invoice_no, user_id, payer_name, payer_email,
  source_type, tax_type_id, tax_code, tax_name, tax_rate, period_start,
  tax_base, amount
)
SELECT
  sc.id,
  i.id,
  i.invoice_no,
  i.user_id,
  COALESCE(NULLIF(BTRIM(d.company_data->>'nama_perusahaan'), ''), NULLIF(BTRIM(d.company_data->>'company_name'), ''), u.nama),
  u.email,
  'COMPANY_ONBOARDING',
  CASE WHEN COALESCE(tax.item->>'id', '') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    THEN (tax.item->>'id')::uuid ELSE NULL END,
  COALESCE(NULLIF(tax.item->>'code', ''), 'PPN'),
  COALESCE(NULLIF(tax.item->>'name', ''), 'PPN'),
  CASE WHEN COALESCE(tax.item->>'rate', '') ~ '^([0-9]+([.][0-9]+)?|[.][0-9]+)$' THEN (tax.item->>'rate')::numeric ELSE 0 END,
  date_trunc('month', COALESCE(i.paid_at, i.created_at))::date,
  CASE
    WHEN COALESCE(tax.item->>'tax_base', '') ~ '^([0-9]+([.][0-9]+)?|[.][0-9]+)$' THEN (tax.item->>'tax_base')::numeric
    WHEN COALESCE(tax.item->>'rate', '') ~ '^([0-9]+([.][0-9]+)?|[.][0-9]+)$'
      AND (tax.item->>'rate')::numeric > 0
      AND COALESCE(tax.item->>'amount', '') ~ '^([0-9]+([.][0-9]+)?|[.][0-9]+)$'
      THEN ((tax.item->>'amount')::numeric * 100 / (tax.item->>'rate')::numeric)
    ELSE 0
  END,
  (tax.item->>'amount')::numeric
FROM system.system_invoices i
JOIN LATERAL (
  SELECT d.company_data, d.unit_usaha_data, d.pricing_data
  FROM companies.setup_drafts d
  WHERE d.user_id = i.user_id
    AND d.created_at <= i.created_at + INTERVAL '10 minutes'
    AND d.created_at >= i.created_at - INTERVAL '45 days'
  ORDER BY d.created_at DESC
  LIMIT 1
) d ON TRUE
JOIN core.users u ON u.id = i.user_id
CROSS JOIN LATERAL jsonb_array_elements(
  CASE WHEN jsonb_typeof(d.pricing_data->'taxes') = 'array' THEN d.pricing_data->'taxes' ELSE '[]'::jsonb END
) AS tax(item)
CROSS JOIN LATERAL (
  SELECT sc.id
  FROM system.system_company sc
  WHERE sc.is_active = TRUE
  ORDER BY sc.created_at ASC
  LIMIT 1
) sc
WHERE i.status = 'paid'
  AND COALESCE(NULLIF(UPPER(tax.item->>'category'), ''), 'PPN') = 'PPN'
  AND NOT EXISTS (
    SELECT 1 FROM core.tenant_onboarding_requests tr
    WHERE tr.user_id = i.user_id
      AND tr.created_at BETWEEN i.created_at - INTERVAL '10 minutes' AND i.created_at + INTERVAL '10 minutes'
  )
  AND COALESCE(tax.item->>'amount', '') ~ '^([0-9]+([.][0-9]+)?|[.][0-9]+)$'
  AND (tax.item->>'amount')::numeric > 0
ON CONFLICT (invoice_id, tax_code) DO NOTHING;

INSERT INTO system.onboarding_invoice_snapshots (
  invoice_id, system_company_id, invoice_no, source_type, payer_name, payer_email,
  company_data, tenant_data, unit_usaha_data, pricing_data, issuer_data,
  subtotal, tax_amount, total, paid_at
)
SELECT
  i.id,
  sc.id,
  i.invoice_no,
  'COMPANY_ONBOARDING',
  COALESCE(NULLIF(BTRIM(d.company_data->>'nama_perusahaan'), ''), NULLIF(BTRIM(d.company_data->>'company_name'), ''), u.nama),
  u.email,
  COALESCE(d.company_data, '{}'::jsonb),
  '{}'::jsonb,
  COALESCE(d.unit_usaha_data, '{}'::jsonb),
  COALESCE(d.pricing_data, '{}'::jsonb),
  jsonb_build_object(
    'name', sc.name, 'code', sc.code, 'address', sc.alamat,
    'phone', sc.telepon, 'email', sc.email, 'website', sc.website,
    'provinsi_name', sc.provinsi_name, 'kabupaten_name', sc.kabupaten_name
  ),
  CASE WHEN COALESCE(d.pricing_data->>'subtotal', '') ~ '^([0-9]+([.][0-9]+)?|[.][0-9]+)$' THEN (d.pricing_data->>'subtotal')::numeric ELSE 0 END,
  CASE WHEN COALESCE(d.pricing_data->>'tax_amount', '') ~ '^([0-9]+([.][0-9]+)?|[.][0-9]+)$' THEN (d.pricing_data->>'tax_amount')::numeric ELSE 0 END,
  i.amount,
  i.paid_at
FROM system.system_invoices i
JOIN LATERAL (
  SELECT d.company_data, d.unit_usaha_data, d.pricing_data
  FROM companies.setup_drafts d
  WHERE d.user_id = i.user_id
    AND d.created_at <= i.created_at + INTERVAL '10 minutes'
    AND d.created_at >= i.created_at - INTERVAL '45 days'
  ORDER BY d.created_at DESC
  LIMIT 1
) d ON TRUE
JOIN core.users u ON u.id = i.user_id
CROSS JOIN LATERAL (
  SELECT sc.id, sc.name, sc.code, sc.alamat, sc.telepon, sc.email, sc.website,
         prov.name AS provinsi_name, kab.name AS kabupaten_name
  FROM system.system_company sc
  LEFT JOIN wilayah.provinsi prov ON prov.id = sc.provinsi_id
  LEFT JOIN wilayah.kabupaten kab ON kab.id = sc.kabupaten_id
  WHERE sc.is_active = TRUE
  ORDER BY sc.created_at ASC
  LIMIT 1
) sc
WHERE i.status = 'paid'
  AND NOT EXISTS (
    SELECT 1 FROM core.tenant_onboarding_requests tr
    WHERE tr.user_id = i.user_id
      AND tr.created_at BETWEEN i.created_at - INTERVAL '10 minutes' AND i.created_at + INTERVAL '10 minutes'
  )
ON CONFLICT (invoice_id) DO NOTHING;

COMMIT;
