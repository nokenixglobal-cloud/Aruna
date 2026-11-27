-- Marketplace shipping foundation: per-store pickup coordinates and
-- persisted courier/service details for customer order history.
ALTER TABLE companies.company_units
  ADD COLUMN IF NOT EXISTS shipping_postal_code VARCHAR(10),
  ADD COLUMN IF NOT EXISTS shipping_latitude NUMERIC(10, 7),
  ADD COLUMN IF NOT EXISTS shipping_longitude NUMERIC(10, 7);

ALTER TABLE core.tenants
  ADD COLUMN IF NOT EXISTS shipping_postal_code VARCHAR(10),
  ADD COLUMN IF NOT EXISTS shipping_latitude NUMERIC(10, 7),
  ADD COLUMN IF NOT EXISTS shipping_longitude NUMERIC(10, 7);

ALTER TABLE inventory.orders
  ADD COLUMN IF NOT EXISTS shipping_method VARCHAR(30),
  ADD COLUMN IF NOT EXISTS shipping_courier VARCHAR(50),
  ADD COLUMN IF NOT EXISTS shipping_service VARCHAR(80),
  ADD COLUMN IF NOT EXISTS shipping_cost NUMERIC(18, 2),
  ADD COLUMN IF NOT EXISTS shipping_tracking_number VARCHAR(100),
  ADD COLUMN IF NOT EXISTS shipping_status VARCHAR(30) NOT NULL DEFAULT 'UNSELECTED';
