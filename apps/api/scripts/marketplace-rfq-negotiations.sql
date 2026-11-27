-- Run after marketplace-rfq-offers.sql and the marketplace chat schema.
ALTER TABLE marketplace.conversations
  ADD COLUMN IF NOT EXISTS rfq_id uuid REFERENCES marketplace.rfqs(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS rfq_offer_id uuid REFERENCES marketplace.rfq_offers(id) ON DELETE CASCADE;

CREATE UNIQUE INDEX IF NOT EXISTS uq_conversations_rfq_negotiation_offer
  ON marketplace.conversations (rfq_offer_id)
  WHERE type = 'rfq_negotiation' AND rfq_offer_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS marketplace.rfq_negotiation_rounds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_id uuid NOT NULL REFERENCES marketplace.rfqs(id) ON DELETE CASCADE,
  offer_id uuid NOT NULL REFERENCES marketplace.rfq_offers(id) ON DELETE CASCADE,
  round_number integer NOT NULL CHECK (round_number > 0),
  proposer_type varchar(16) NOT NULL CHECK (proposer_type IN ('OWNER', 'SUPPLIER')),
  created_by uuid NOT NULL REFERENCES core.users(id) ON DELETE RESTRICT,
  total_amount numeric(20,2) NOT NULL CHECK (total_amount > 0),
  ppn_rate numeric(5,2) NOT NULL DEFAULT 0 CHECK (ppn_rate >= 0 AND ppn_rate <= 100),
  ppn_amount numeric(20,2) NOT NULL DEFAULT 0,
  grand_total numeric(20,2) NOT NULL CHECK (grand_total > 0),
  duration_days integer NOT NULL CHECK (duration_days > 0),
  valid_until date NOT NULL,
  message text NOT NULL,
  items_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  status varchar(16) NOT NULL DEFAULT 'PROPOSED'
    CHECK (status IN ('PROPOSED', 'SUPERSEDED', 'ACCEPTED', 'DECLINED')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (offer_id, round_number)
);

CREATE INDEX IF NOT EXISTS idx_rfq_negotiation_rounds_offer
  ON marketplace.rfq_negotiation_rounds (offer_id, round_number DESC);
CREATE INDEX IF NOT EXISTS idx_rfq_negotiation_rounds_rfq
  ON marketplace.rfq_negotiation_rounds (rfq_id, created_at DESC);
