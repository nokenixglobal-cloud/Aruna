-- Backfill existing Company Premium document reviews into the unified
-- Super Admin approval queue. Safe to run more than once.
INSERT INTO companies.approvals (
  company_id,
  entity_type,
  entity_id,
  status,
  requested_by,
  created_at
)
SELECT
  d.company_id,
  'setup_draft_verification',
  d.id,
  'pending',
  d.user_id,
  COALESCE(d.updated_at, NOW())
FROM companies.setup_drafts d
JOIN core.users u ON u.id = d.user_id
WHERE d.company_id IS NOT NULL
  AND d.status = 'pending'
  AND u.status_setup = 'waiting_verification'
  AND NOT EXISTS (
    SELECT 1
    FROM companies.approvals a
    WHERE a.company_id = d.company_id
      AND a.entity_type = 'setup_draft_verification'
      AND a.entity_id = d.id
      AND a.status = 'pending'
  );
