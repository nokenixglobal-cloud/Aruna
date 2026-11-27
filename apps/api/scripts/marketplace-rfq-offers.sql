CREATE TABLE IF NOT EXISTS marketplace.rfq_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_id uuid NOT NULL REFERENCES marketplace.rfqs(id) ON DELETE CASCADE,
  bidder_company_id uuid,
  bidder_tenant_id uuid,
  submitted_by uuid NOT NULL REFERENCES core.users(id) ON DELETE RESTRICT,
  bidder_name varchar(250) NOT NULL,
  offer_price numeric(20,2) NOT NULL CHECK (offer_price > 0),
  duration_days integer NOT NULL CHECK (duration_days > 0),
  message text NOT NULL,
  status varchar(20) NOT NULL DEFAULT 'SUBMITTED' CHECK (status IN ('SUBMITTED', 'WITHDRAWN', 'ACCEPTED', 'REJECTED')),
  submitted_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT rfq_offers_exactly_one_bidder CHECK ((bidder_company_id IS NOT NULL AND bidder_tenant_id IS NULL) OR (bidder_company_id IS NULL AND bidder_tenant_id IS NOT NULL))
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_rfq_offer_company ON marketplace.rfq_offers(rfq_id, bidder_company_id) WHERE bidder_company_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_rfq_offer_tenant ON marketplace.rfq_offers(rfq_id, bidder_tenant_id) WHERE bidder_tenant_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_rfq_offers_rfq_submitted ON marketplace.rfq_offers(rfq_id, submitted_at DESC);

CREATE TABLE IF NOT EXISTS marketplace.rfq_offer_drafts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_id uuid NOT NULL REFERENCES marketplace.rfqs(id) ON DELETE CASCADE,
  bidder_company_id uuid,
  bidder_tenant_id uuid,
  submitted_by uuid NOT NULL REFERENCES core.users(id) ON DELETE CASCADE,
  draft_payload jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT rfq_offer_drafts_exactly_one_bidder CHECK (
    (bidder_company_id IS NOT NULL AND bidder_tenant_id IS NULL)
    OR (bidder_company_id IS NULL AND bidder_tenant_id IS NOT NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_rfq_offer_draft_company
  ON marketplace.rfq_offer_drafts(rfq_id, bidder_company_id) WHERE bidder_company_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_rfq_offer_draft_tenant
  ON marketplace.rfq_offer_drafts(rfq_id, bidder_tenant_id) WHERE bidder_tenant_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS marketplace.rfq_offer_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_id uuid NOT NULL REFERENCES marketplace.rfq_offers(id) ON DELETE CASCADE,
  rfq_item_id uuid NOT NULL REFERENCES marketplace.rfq_items(id) ON DELETE CASCADE,
  item_name varchar(250) NOT NULL,
  quantity numeric(20,4) NOT NULL CHECK (quantity > 0),
  unit_name varchar(120) NOT NULL,
  unit_price numeric(20,2) NOT NULL CHECK (unit_price > 0),
  line_total numeric(20,2) NOT NULL CHECK (line_total > 0),
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (offer_id, rfq_item_id)
);

CREATE INDEX IF NOT EXISTS idx_rfq_offer_items_offer ON marketplace.rfq_offer_items(offer_id, sort_order);

-- Supplier identity and catalog snapshot selected while preparing an offer.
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

-- Additional validity period and supplier-submitted supporting files.
ALTER TABLE marketplace.rfq_offers
  ADD COLUMN IF NOT EXISTS valid_until date;
ALTER TABLE marketplace.rfq_offers
  ADD COLUMN IF NOT EXISTS bidder_technical_specification text;
ALTER TABLE marketplace.rfq_offers
  ADD COLUMN IF NOT EXISTS ppn_rate numeric(5,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS ppn_amount numeric(20,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS grand_total numeric(20,2) NOT NULL DEFAULT 0;

UPDATE marketplace.rfq_offers
SET grand_total = offer_price
WHERE grand_total = 0;

CREATE TABLE IF NOT EXISTS marketplace.rfq_offer_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_id uuid NOT NULL REFERENCES marketplace.rfq_offers(id) ON DELETE CASCADE,
  rfq_item_id uuid REFERENCES marketplace.rfq_items(id) ON DELETE CASCADE,
  file_kind varchar(16) NOT NULL CHECK (file_kind IN ('image', 'document')),
  original_name varchar(255) NOT NULL,
  file_name varchar(255) NOT NULL,
  file_url text NOT NULL,
  mime_type varchar(150) NOT NULL,
  size_bytes bigint NOT NULL CHECK (size_bytes > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT rfq_offer_attachment_target_check CHECK (
    (file_kind = 'document' AND rfq_item_id IS NULL)
    OR (file_kind = 'image' AND rfq_item_id IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_rfq_offer_attachments_offer
  ON marketplace.rfq_offer_attachments(offer_id, created_at);
CREATE INDEX IF NOT EXISTS idx_rfq_offer_attachments_item
  ON marketplace.rfq_offer_attachments(rfq_item_id) WHERE rfq_item_id IS NOT NULL;
