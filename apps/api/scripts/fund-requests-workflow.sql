-- Run once against the application database before deploying the updated API.
-- All statements are idempotent and preserve existing fund request rows.

ALTER TABLE IF EXISTS finance.fund_requests
  ADD COLUMN IF NOT EXISTS request_number varchar(40),
  ADD COLUMN IF NOT EXISTS tax_type_id uuid,
  ADD COLUMN IF NOT EXISTS tax_rate numeric(8,4) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tax_amount numeric(18,2) NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX IF NOT EXISTS fund_requests_request_number_unique
  ON finance.fund_requests (company_id, request_number)
  WHERE request_number IS NOT NULL;

-- Backfill a readable reference for pre-existing requests.
UPDATE finance.fund_requests
SET request_number = 'PD-' || TO_CHAR(created_at, 'YYYYMMDD') || '-' || UPPER(SUBSTRING(REPLACE(id::text, '-', '') FROM 1 FOR 6))
WHERE request_number IS NULL;
