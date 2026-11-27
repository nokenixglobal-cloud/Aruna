-- Allow the buyer's order history to retain cancelled shipping-quote requests.
-- Run after marketplace-assembled-shipping-quotes.sql.
BEGIN;

ALTER TABLE marketplace.assembled_shipping_quotes
  DROP CONSTRAINT IF EXISTS assembled_shipping_quotes_status_check;

ALTER TABLE marketplace.assembled_shipping_quotes
  DROP CONSTRAINT IF EXISTS chk_assembled_shipping_quotes_status;

ALTER TABLE marketplace.assembled_shipping_quotes
  ADD CONSTRAINT chk_assembled_shipping_quotes_status
  CHECK (status IN ('PENDING_SELLER', 'OFFERED', 'ACCEPTED', 'CANCELLED'));

COMMIT;
