-- Rename RFQ contract documents to SPK documents and persist official identity.
-- Safe to run once on databases that still use rfq_contract_documents, and
-- safe to rerun after the migration has completed.
DO $$
BEGIN
  IF to_regclass('marketplace.rfq_spk_documents') IS NULL
     AND to_regclass('marketplace.rfq_contract_documents') IS NOT NULL THEN
    ALTER TABLE marketplace.rfq_contract_documents RENAME TO rfq_spk_documents;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS marketplace.rfq_spk_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_id uuid NOT NULL REFERENCES marketplace.rfqs(id) ON DELETE CASCADE,
  offer_id uuid NOT NULL UNIQUE REFERENCES marketplace.rfq_offers(id) ON DELETE CASCADE,
  accepted_round_id uuid NOT NULL REFERENCES marketplace.rfq_negotiation_rounds(id) ON DELETE RESTRICT,
  spk_number varchar(80),
  spk_date timestamptz,
  file_name varchar(180) NOT NULL,
  pdf_data bytea NOT NULL,
  template_version integer NOT NULL DEFAULT 5,
  generated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE marketplace.rfq_spk_documents
  ADD COLUMN IF NOT EXISTS spk_number varchar(80),
  ADD COLUMN IF NOT EXISTS spk_date timestamptz,
  ADD COLUMN IF NOT EXISTS template_version integer;

UPDATE marketplace.rfq_spk_documents d
SET spk_date = COALESCE(d.spk_date, nr.accepted_at, d.generated_at),
    spk_number = COALESCE(
      d.spk_number,
      'SPK/ARUNA/' || TO_CHAR(COALESCE(nr.accepted_at, d.generated_at) AT TIME ZONE 'Asia/Jakarta', 'YYYY') || '/' ||
        UPPER(LEFT(REPLACE(nr.id::text, '-', ''), 12))
    ),
    template_version = LEAST(COALESCE(d.template_version, 4), 4)
FROM marketplace.rfq_negotiation_rounds nr
WHERE nr.id = d.accepted_round_id
  AND (d.spk_number IS NULL OR d.spk_date IS NULL OR d.template_version IS NULL);

UPDATE marketplace.rfq_spk_documents
SET spk_date = COALESCE(spk_date, generated_at),
    template_version = COALESCE(template_version, 4)
WHERE spk_date IS NULL OR template_version IS NULL;

ALTER TABLE marketplace.rfq_spk_documents
  ALTER COLUMN spk_number SET NOT NULL,
  ALTER COLUMN spk_date SET NOT NULL,
  ALTER COLUMN template_version SET DEFAULT 5,
  ALTER COLUMN template_version SET NOT NULL;

DO $$
BEGIN
  IF to_regclass('marketplace.idx_rfq_spk_documents_rfq') IS NULL
     AND to_regclass('marketplace.idx_rfq_contract_documents_rfq') IS NOT NULL THEN
    ALTER INDEX marketplace.idx_rfq_contract_documents_rfq RENAME TO idx_rfq_spk_documents_rfq;
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS uq_rfq_spk_documents_number
  ON marketplace.rfq_spk_documents(spk_number);
CREATE INDEX IF NOT EXISTS idx_rfq_spk_documents_rfq
  ON marketplace.rfq_spk_documents(rfq_id, generated_at DESC);
