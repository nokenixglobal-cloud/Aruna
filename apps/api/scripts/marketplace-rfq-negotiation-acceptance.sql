-- Run once to add an audit trail for accepted negotiation rounds.
ALTER TABLE marketplace.rfq_negotiation_rounds
  ADD COLUMN IF NOT EXISTS accepted_by uuid REFERENCES core.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS accepted_at timestamptz;

-- One immutable PDF contract/SPK per accepted offer. Downloads go through the
-- authenticated API so only the RFQ owner and the bidder can access the file.
CREATE TABLE IF NOT EXISTS marketplace.rfq_contract_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_id uuid NOT NULL REFERENCES marketplace.rfqs(id) ON DELETE CASCADE,
  offer_id uuid NOT NULL UNIQUE REFERENCES marketplace.rfq_offers(id) ON DELETE CASCADE,
  accepted_round_id uuid NOT NULL REFERENCES marketplace.rfq_negotiation_rounds(id) ON DELETE RESTRICT,
  file_name varchar(180) NOT NULL,
  pdf_data bytea NOT NULL,
  template_version integer NOT NULL DEFAULT 3,
  generated_at timestamptz NOT NULL DEFAULT now()
);

-- Force older generated PDFs to be rebuilt with the formal SPK wording.
ALTER TABLE marketplace.rfq_contract_documents
  ADD COLUMN IF NOT EXISTS template_version integer;
UPDATE marketplace.rfq_contract_documents
SET template_version = 2
WHERE template_version IS NULL;
UPDATE marketplace.rfq_contract_documents
SET template_version = 2
WHERE template_version < 3;
ALTER TABLE marketplace.rfq_contract_documents
  ALTER COLUMN template_version SET DEFAULT 3,
  ALTER COLUMN template_version SET NOT NULL;

CREATE INDEX IF NOT EXISTS idx_rfq_contract_documents_rfq
  ON marketplace.rfq_contract_documents(rfq_id, generated_at DESC);
