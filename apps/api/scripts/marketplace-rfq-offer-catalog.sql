-- Persist the supplier identity and product-catalog snapshot selected for an RFQ offer.
ALTER TABLE marketplace.rfq_offers
  ADD COLUMN IF NOT EXISTS bidder_company_unit_uuid uuid;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'rfq_offers_bidder_company_unit_fk'
      AND conrelid = 'marketplace.rfq_offers'::regclass
  ) THEN
    ALTER TABLE marketplace.rfq_offers
      ADD CONSTRAINT rfq_offers_bidder_company_unit_fk
      FOREIGN KEY (bidder_company_unit_uuid)
      REFERENCES companies.company_units(unit_uuid)
      ON DELETE SET NULL;
  END IF;
END $$;

ALTER TABLE marketplace.rfq_offer_items
  ADD COLUMN IF NOT EXISTS catalog_product_id uuid,
  ADD COLUMN IF NOT EXISTS catalog_product_unit_id uuid,
  ADD COLUMN IF NOT EXISTS catalog_product_name varchar(255),
  ADD COLUMN IF NOT EXISTS catalog_brand_name varchar(255),
  ADD COLUMN IF NOT EXISTS catalog_product_image_url text;

CREATE INDEX IF NOT EXISTS idx_rfq_offer_items_catalog_product
  ON marketplace.rfq_offer_items(catalog_product_id)
  WHERE catalog_product_id IS NOT NULL;
