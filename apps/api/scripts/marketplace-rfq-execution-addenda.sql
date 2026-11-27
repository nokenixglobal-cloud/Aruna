-- Addenda preserve the accepted SPK as the original document while recording
-- approved scope/value changes as separate signed documents.
CREATE TABLE IF NOT EXISTS marketplace.rfq_execution_addenda (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  execution_id uuid NOT NULL REFERENCES marketplace.rfq_executions(id) ON DELETE CASCADE,
  sequence_number integer NOT NULL CHECK (sequence_number > 0),
  addendum_number varchar(160) NOT NULL UNIQUE,
  title varchar(200) NOT NULL,
  reason text NOT NULL,
  status varchar(20) NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING','ACCEPTED','REJECTED')),
  subtotal_delta numeric(18,2) NOT NULL,
  ppn_rate numeric(7,2) NOT NULL DEFAULT 0,
  ppn_delta numeric(18,2) NOT NULL DEFAULT 0,
  grand_total_delta numeric(18,2) NOT NULL,
  previous_total numeric(18,2) NOT NULL,
  new_total numeric(18,2),
  created_by uuid REFERENCES core.users(id) ON DELETE SET NULL,
  accepted_by uuid REFERENCES core.users(id) ON DELETE SET NULL,
  responded_by uuid REFERENCES core.users(id) ON DELETE SET NULL,
  review_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  accepted_at timestamptz,
  responded_at timestamptz,
  pdf_file_name varchar(180),
  pdf_data bytea,
  CONSTRAINT uq_rfq_execution_addenda_sequence UNIQUE (execution_id, sequence_number)
);

ALTER TABLE marketplace.rfq_execution_addenda
  ADD COLUMN IF NOT EXISTS responded_by uuid REFERENCES core.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS responded_at timestamptz;

CREATE UNIQUE INDEX IF NOT EXISTS uq_rfq_execution_addenda_pending
  ON marketplace.rfq_execution_addenda(execution_id)
  WHERE status = 'PENDING';

CREATE INDEX IF NOT EXISTS idx_rfq_execution_addenda_history
  ON marketplace.rfq_execution_addenda(execution_id, sequence_number DESC);

CREATE TABLE IF NOT EXISTS marketplace.rfq_execution_addendum_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  addendum_id uuid NOT NULL REFERENCES marketplace.rfq_execution_addenda(id) ON DELETE CASCADE,
  source_item_id uuid,
  image_file_url text,
  image_file_name varchar(255),
  image_mime_type varchar(120),
  action varchar(12) NOT NULL CHECK (action IN ('ADD','DEDUCT')),
  item_name varchar(200) NOT NULL,
  description text,
  quantity numeric(18,2) NOT NULL CHECK (quantity > 0),
  unit_name varchar(80) NOT NULL,
  unit_price numeric(18,2) NOT NULL CHECK (unit_price >= 0),
  subtotal_delta numeric(18,2) NOT NULL,
  sort_order integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE marketplace.rfq_execution_addendum_items
  ADD COLUMN IF NOT EXISTS source_item_id uuid,
  ADD COLUMN IF NOT EXISTS image_file_url text,
  ADD COLUMN IF NOT EXISTS image_file_name varchar(255),
  ADD COLUMN IF NOT EXISTS image_mime_type varchar(120);

CREATE INDEX IF NOT EXISTS idx_rfq_execution_addendum_items_order
  ON marketplace.rfq_execution_addendum_items(addendum_id, sort_order, created_at);
