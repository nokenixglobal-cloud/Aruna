-- Configure platform fees for marketplace checkout.
CREATE SCHEMA IF NOT EXISTS marketplace;

CREATE TABLE IF NOT EXISTS marketplace.marketplace_fee_settings (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  is_enabled boolean NOT NULL DEFAULT false,
  calculation_method varchar(20) NOT NULL DEFAULT 'PERCENTAGE'
    CHECK (calculation_method IN ('PERCENTAGE', 'FIXED', 'COMBINED')),
  percentage_rate numeric(7,4) NOT NULL DEFAULT 0
    CHECK (percentage_rate >= 0 AND percentage_rate <= 100),
  fixed_amount numeric(14,2) NOT NULL DEFAULT 0
    CHECK (fixed_amount >= 0),
  fee_payer varchar(10) NOT NULL DEFAULT 'SELLER'
    CHECK (fee_payer = 'SELLER'),
  calculation_basis varchar(40) NOT NULL DEFAULT 'PRODUCT_SUBTOTAL_AFTER_DISCOUNT'
    CHECK (calculation_basis = 'PRODUCT_SUBTOTAL_AFTER_DISCOUNT'),
  charge_per_seller_order boolean NOT NULL DEFAULT true,
  category_rates jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO marketplace.marketplace_fee_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;


ALTER TABLE marketplace.marketplace_fee_settings ADD COLUMN IF NOT EXISTS category_rates jsonb NOT NULL DEFAULT '[]'::jsonb;

