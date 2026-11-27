CREATE SCHEMA IF NOT EXISTS system;

CREATE TABLE IF NOT EXISTS system.marketplace_hero_banners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title varchar(160) NULL,
  subtitle varchar(500) NULL,
  image_url varchar(600) NOT NULL,
  image_alt varchar(200) NULL,
  button_text varchar(80) NULL,
  button_url varchar(500) NULL,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  starts_at timestamptz NULL,
  ends_at timestamptz NULL,
  created_by uuid NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT marketplace_hero_banners_schedule_check
    CHECK (starts_at IS NULL OR ends_at IS NULL OR starts_at <= ends_at)
);

CREATE INDEX IF NOT EXISTS idx_marketplace_hero_banners_active_order
  ON system.marketplace_hero_banners (is_active, sort_order, created_at);

INSERT INTO system.marketplace_hero_banners (image_url, image_alt, sort_order, is_active)
SELECT seed.image_url, seed.image_alt, seed.sort_order, true
FROM (VALUES
  ('/hero/hero-business.svg', 'Promosi bisnis marketplace', 10),
  ('/hero/hero-dashboard.svg', 'Jelajahi katalog marketplace', 20),
  ('/hero/hero-scale.svg', 'Tumbuh bersama marketplace', 30)
) AS seed(image_url, image_alt, sort_order)
WHERE NOT EXISTS (
  SELECT 1 FROM system.marketplace_hero_banners existing WHERE existing.image_url = seed.image_url
);
