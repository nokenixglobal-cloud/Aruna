CREATE SCHEMA IF NOT EXISTS system;

CREATE TABLE IF NOT EXISTS system.marketplace_header_announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message varchar(350) NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  starts_at timestamptz NULL,
  ends_at timestamptz NULL,
  created_by uuid NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT marketplace_header_announcements_schedule_check
    CHECK (starts_at IS NULL OR ends_at IS NULL OR starts_at <= ends_at)
);

CREATE INDEX IF NOT EXISTS idx_marketplace_header_announcements_active_order
  ON system.marketplace_header_announcements (is_active, sort_order, created_at);

INSERT INTO system.marketplace_header_announcements (message, sort_order, is_active)
SELECT seed.message, seed.sort_order, true
FROM (VALUES
  ('🔥 Gratis Ongkir Papua', 10),
  ('Diskon Brand Resmi', 20),
  ('Cashback Marketplace', 30),
  ('Promo UMKM Lokal 🔥', 40)
) AS seed(message, sort_order)
WHERE NOT EXISTS (
  SELECT 1
  FROM system.marketplace_header_announcements existing
  WHERE existing.message = seed.message
);
