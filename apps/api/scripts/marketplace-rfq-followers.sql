-- Separate RFQ follows from submitted offers so bidders can save RFQs before quoting.
CREATE TABLE IF NOT EXISTS marketplace.rfq_followers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_id uuid NOT NULL REFERENCES marketplace.rfqs(id) ON DELETE CASCADE,
  bidder_company_id uuid,
  bidder_tenant_id uuid,
  followed_by uuid NOT NULL REFERENCES core.users(id) ON DELETE RESTRICT,
  followed_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT rfq_followers_exactly_one_bidder CHECK (
    (bidder_company_id IS NOT NULL AND bidder_tenant_id IS NULL)
    OR (bidder_company_id IS NULL AND bidder_tenant_id IS NOT NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_rfq_follower_company
  ON marketplace.rfq_followers(rfq_id, bidder_company_id) WHERE bidder_company_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_rfq_follower_tenant
  ON marketplace.rfq_followers(rfq_id, bidder_tenant_id) WHERE bidder_tenant_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_rfq_followers_bidder_company
  ON marketplace.rfq_followers(bidder_company_id, followed_at DESC) WHERE bidder_company_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_rfq_followers_bidder_tenant
  ON marketplace.rfq_followers(bidder_tenant_id, followed_at DESC) WHERE bidder_tenant_id IS NOT NULL;

-- Existing offer records are also participation and should appear as followed.
INSERT INTO marketplace.rfq_followers (rfq_id, bidder_company_id, bidder_tenant_id, followed_by, followed_at)
SELECT rfq_id, bidder_company_id, bidder_tenant_id, submitted_by, submitted_at
FROM marketplace.rfq_offers
WHERE bidder_company_id IS NOT NULL
ON CONFLICT (rfq_id, bidder_company_id) WHERE bidder_company_id IS NOT NULL DO NOTHING;

INSERT INTO marketplace.rfq_followers (rfq_id, bidder_company_id, bidder_tenant_id, followed_by, followed_at)
SELECT rfq_id, bidder_company_id, bidder_tenant_id, submitted_by, submitted_at
FROM marketplace.rfq_offers
WHERE bidder_tenant_id IS NOT NULL
ON CONFLICT (rfq_id, bidder_tenant_id) WHERE bidder_tenant_id IS NOT NULL DO NOTHING;
