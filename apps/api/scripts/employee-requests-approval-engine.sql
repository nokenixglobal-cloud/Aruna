-- Persist the employee request approval state on its business record.
-- The Approval Engine remains the source of workflow actions and reviewer notes.
ALTER TABLE companies.company_employee_requests
  ADD COLUMN IF NOT EXISTS approval_status varchar(20) NOT NULL DEFAULT 'pending';

-- Preserve the status of requests created before the Approval Engine migration.
UPDATE companies.company_employee_requests er
SET approval_status = CASE
  WHEN (
    SELECT LOWER(legacy.status)
    FROM companies.approvals legacy
    WHERE legacy.entity_type IN ('employee_request', 'staff_request')
      AND legacy.entity_id = er.id
      AND legacy.company_id = er.company_id
    ORDER BY legacy.created_at DESC
    LIMIT 1
  ) IN ('approved', 'rejected', 'pending') THEN (
    SELECT LOWER(legacy.status)
    FROM companies.approvals legacy
    WHERE legacy.entity_type IN ('employee_request', 'staff_request')
      AND legacy.entity_id = er.id
      AND legacy.company_id = er.company_id
    ORDER BY legacy.created_at DESC
    LIMIT 1
  )
  ELSE 'pending'
END
WHERE er.approval_status = 'pending'
  AND EXISTS (
    SELECT 1
    FROM companies.approvals legacy
    WHERE legacy.entity_type IN ('employee_request', 'staff_request')
      AND legacy.entity_id = er.id
      AND legacy.company_id = er.company_id
  );

-- Move still-pending legacy requests into the configured company workflow.
-- Rows without a configured workflow remain unchanged and can be resubmitted
-- after the company enables Approval for Absensi & Cuti.
WITH employee_menu AS (
  SELECT id
  FROM core.menus
  WHERE is_active = TRUE
    AND LOWER(TRIM(TRAILING '/' FROM COALESCE(route, ''))) LIKE '%/hr-payroll/absensi-cuti'
  ORDER BY is_base_menu DESC, order_number ASC
  LIMIT 1
), legacy_pending AS (
  SELECT DISTINCT ON (a.company_id, a.entity_id)
         a.company_id, a.entity_id, a.requested_by, m.id AS menu_id
  FROM companies.approvals a
  CROSS JOIN employee_menu m
  WHERE a.entity_type IN ('employee_request', 'staff_request')
    AND a.status = 'pending'
    AND EXISTS (
      SELECT 1 FROM companies.approval_workflows w
      WHERE w.company_id = a.company_id AND w.menu_id = m.id
    )
  ORDER BY a.company_id, a.entity_id, a.created_at DESC
)
INSERT INTO companies.approval_requests (
  company_id, menu_id, reference_id, requester_id, status
)
SELECT lp.company_id, lp.menu_id, lp.entity_id, lp.requested_by, 'pending'
FROM legacy_pending lp
WHERE NOT EXISTS (
  SELECT 1 FROM companies.approval_requests ar
  WHERE ar.company_id = lp.company_id
    AND ar.menu_id = lp.menu_id
    AND ar.reference_id = lp.entity_id
    AND ar.status = 'pending'
);

INSERT INTO companies.approval_request_steps (
  approval_request_id, company_role_id, step_order, status
)
SELECT ar.id, w.company_role_id, w.step_order, 'pending'
FROM companies.approval_requests ar
INNER JOIN core.menus m ON m.id = ar.menu_id
INNER JOIN companies.approval_workflows w
  ON w.company_id = ar.company_id AND w.menu_id = ar.menu_id
INNER JOIN companies.approvals legacy
  ON legacy.company_id = ar.company_id
  AND legacy.entity_id = ar.reference_id
  AND legacy.entity_type IN ('employee_request', 'staff_request')
  AND legacy.status = 'pending'
WHERE ar.status = 'pending'
  AND LOWER(TRIM(TRAILING '/' FROM COALESCE(m.route, ''))) LIKE '%/hr-payroll/absensi-cuti'
  AND NOT EXISTS (
    SELECT 1 FROM companies.approval_request_steps ars
    WHERE ars.approval_request_id = ar.id
      AND ars.company_role_id = w.company_role_id
      AND ars.step_order = w.step_order
  );

CREATE INDEX IF NOT EXISTS idx_company_employee_requests_approval_status
  ON companies.company_employee_requests (company_id, approval_status, created_at DESC)
  WHERE deleted_at IS NULL;
