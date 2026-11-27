-- Persist notification read state per administrator across devices.
BEGIN;

CREATE SCHEMA IF NOT EXISTS system;

CREATE TABLE IF NOT EXISTS system.admin_notification_reads (
  admin_user_id uuid NOT NULL,
  notification_key varchar(250) NOT NULL,
  category varchar(40) NOT NULL CHECK (
    category IN ('approval', 'unit_usaha', 'tenant_seller', 'tenant_company', 'company_addon', 'billing_due', 'payment_received')
  ),
  read_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pk_admin_notification_reads PRIMARY KEY (admin_user_id, notification_key)
);

-- Refresh the check constraint on databases where this table was created
-- before payment-received notifications were introduced.
ALTER TABLE system.admin_notification_reads
  DROP CONSTRAINT IF EXISTS admin_notification_reads_category_check;

ALTER TABLE system.admin_notification_reads
  ADD CONSTRAINT admin_notification_reads_category_check
  CHECK (category IN ('approval', 'unit_usaha', 'tenant_seller', 'tenant_company', 'company_addon', 'billing_due', 'payment_received'));

CREATE INDEX IF NOT EXISTS idx_admin_notification_reads_read_at
  ON system.admin_notification_reads (read_at);

COMMIT;
