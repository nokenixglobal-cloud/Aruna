-- RFQ execution records are created from accepted RFQ offers.
CREATE TABLE IF NOT EXISTS marketplace.rfq_executions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_id uuid NOT NULL REFERENCES marketplace.rfqs(id) ON DELETE CASCADE,
  offer_id uuid NOT NULL UNIQUE REFERENCES marketplace.rfq_offers(id) ON DELETE CASCADE,
  status varchar(30) NOT NULL DEFAULT 'PREPARATION'
    CHECK (status IN ('PREPARATION','IN_PROGRESS','UNDER_REVIEW','REVISION_REQUIRED','COMPLETED','CANCELLED')),
  start_date date,
  target_end_date date,
  kickoff_notes text,
  progress_percent smallint NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  created_by uuid,
  created_at timestamp without time zone NOT NULL DEFAULT now(),
  updated_at timestamp without time zone NOT NULL DEFAULT now(),
  completed_at timestamp without time zone
);

CREATE INDEX IF NOT EXISTS idx_rfq_executions_rfq ON marketplace.rfq_executions(rfq_id);
CREATE INDEX IF NOT EXISTS idx_rfq_executions_status ON marketplace.rfq_executions(status);

CREATE TABLE IF NOT EXISTS marketplace.rfq_execution_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  execution_id uuid NOT NULL REFERENCES marketplace.rfq_executions(id) ON DELETE CASCADE,
  title varchar(200) NOT NULL,
  description text,
  due_date date,
  status varchar(30) NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING','IN_PROGRESS','SUBMITTED','REVISION_REQUIRED','COMPLETED')),
  sort_order integer NOT NULL DEFAULT 0,
  submitted_at timestamp without time zone,
  reviewed_at timestamp without time zone,
  review_note text,
  created_by uuid,
  created_at timestamp without time zone NOT NULL DEFAULT now(),
  updated_at timestamp without time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_rfq_execution_milestones_execution
  ON marketplace.rfq_execution_milestones(execution_id, sort_order, created_at);

CREATE TABLE IF NOT EXISTS marketplace.rfq_execution_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  execution_id uuid NOT NULL REFERENCES marketplace.rfq_executions(id) ON DELETE CASCADE,
  milestone_id uuid REFERENCES marketplace.rfq_execution_milestones(id) ON DELETE SET NULL,
  author_id uuid,
  title varchar(200) NOT NULL,
  body text NOT NULL,
  progress_percent smallint CHECK (progress_percent BETWEEN 0 AND 100),
  report_type varchar(30) NOT NULL DEFAULT 'PROGRESS'
    CHECK (report_type IN ('PROGRESS','CHANGE_REQUEST','INSPECTION','HANDOVER')),
  created_at timestamp without time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_rfq_execution_reports_execution
  ON marketplace.rfq_execution_reports(execution_id, created_at DESC);

-- Simpan hasil pemeriksaan pada laporan terkait agar tanggapan tidak tercampur antar laporan.
ALTER TABLE marketplace.rfq_execution_reports
  ADD COLUMN IF NOT EXISTS review_status varchar(30),
  ADD COLUMN IF NOT EXISTS review_note text,
  ADD COLUMN IF NOT EXISTS reviewed_by uuid,
  ADD COLUMN IF NOT EXISTS reviewed_at timestamp without time zone;

CREATE INDEX IF NOT EXISTS idx_rfq_execution_reports_milestone
  ON marketplace.rfq_execution_reports(milestone_id, created_at DESC);

-- Pindahkan status pemeriksaan yang sudah ada ke laporan terakhir pada milestone terkait.
UPDATE marketplace.rfq_execution_reports AS report
SET review_status = milestone.status,
    review_note = milestone.review_note,
    reviewed_at = milestone.reviewed_at
FROM marketplace.rfq_execution_milestones AS milestone
WHERE report.milestone_id = milestone.id
  AND milestone.reviewed_at IS NOT NULL
  AND report.id = (
    SELECT latest.id
    FROM marketplace.rfq_execution_reports AS latest
    WHERE latest.milestone_id = milestone.id
    ORDER BY latest.created_at DESC, latest.id DESC
    LIMIT 1
  );

CREATE TABLE IF NOT EXISTS marketplace.rfq_execution_report_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id uuid NOT NULL REFERENCES marketplace.rfq_execution_reports(id) ON DELETE CASCADE,
  original_name varchar(255) NOT NULL,
  file_name varchar(255) NOT NULL,
  file_url text NOT NULL,
  mime_type varchar(150),
  size_bytes bigint,
  created_at timestamp without time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_rfq_execution_report_attachments_report
  ON marketplace.rfq_execution_report_attachments(report_id);

CREATE TABLE IF NOT EXISTS marketplace.rfq_execution_change_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  execution_id uuid NOT NULL REFERENCES marketplace.rfq_executions(id) ON DELETE CASCADE,
  requested_by uuid,
  requested_by_type varchar(15) NOT NULL DEFAULT 'SUPPLIER' CHECK (requested_by_type IN ('OWNER','SUPPLIER')),
  title varchar(200) NOT NULL,
  details text NOT NULL,
  current_target_end_date date,
  proposed_target_end_date date,
  extension_days integer,
  status varchar(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','APPROVED','REJECTED')),
  response_note text,
  responded_by uuid,
  responded_at timestamp without time zone,
  created_at timestamp without time zone NOT NULL DEFAULT now()
);

ALTER TABLE marketplace.rfq_execution_change_requests
  DROP CONSTRAINT IF EXISTS rfq_execution_change_requests_request_type_check,
  DROP COLUMN IF EXISTS request_type,
  ADD COLUMN IF NOT EXISTS current_target_end_date date,
  ADD COLUMN IF NOT EXISTS proposed_target_end_date date,
  ADD COLUMN IF NOT EXISTS extension_days integer;

CREATE INDEX IF NOT EXISTS idx_rfq_execution_changes_execution
  ON marketplace.rfq_execution_change_requests(execution_id, created_at DESC);

CREATE TABLE IF NOT EXISTS marketplace.rfq_execution_change_request_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES marketplace.rfq_execution_change_requests(id) ON DELETE CASCADE,
  original_name varchar(255) NOT NULL,
  file_name varchar(255) NOT NULL,
  file_url text NOT NULL,
  mime_type varchar(120),
  size_bytes bigint,
  created_at timestamp without time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_rfq_execution_change_attachments_request
  ON marketplace.rfq_execution_change_request_attachments(request_id, created_at);

CREATE TABLE IF NOT EXISTS marketplace.rfq_execution_handovers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  execution_id uuid NOT NULL UNIQUE REFERENCES marketplace.rfq_executions(id) ON DELETE CASCADE,
  submitted_by uuid,
  summary text NOT NULL,
  status varchar(25) NOT NULL DEFAULT 'SUBMITTED'
    CHECK (status IN ('SUBMITTED','REVISION_REQUIRED','ACCEPTED')),
  bast_file_name varchar(180),
  bast_pdf bytea,
  review_note text,
  reviewed_by uuid,
  submitted_at timestamp without time zone NOT NULL DEFAULT now(),
  reviewed_at timestamp without time zone
);

CREATE TABLE IF NOT EXISTS marketplace.rfq_execution_handover_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  handover_id uuid NOT NULL REFERENCES marketplace.rfq_execution_handovers(id) ON DELETE CASCADE,
  original_name varchar(255) NOT NULL,
  file_name varchar(255) NOT NULL,
  file_url text NOT NULL,
  mime_type varchar(150),
  size_bytes bigint NOT NULL DEFAULT 0,
  created_at timestamp without time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_rfq_execution_handover_attachments_handover
  ON marketplace.rfq_execution_handover_attachments(handover_id, created_at);
